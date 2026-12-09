package com.fincore.service;

import com.fincore.dto.request.TransferRequest;
import com.fincore.entity.*;
import com.fincore.exception.*;
import com.fincore.mapper.EntityMapper;
import com.fincore.repository.*;
import com.fincore.util.ReferenceNumberGenerator;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.*;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransferServiceTest {

    @Mock AccountRepository accountRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock NotificationService notificationService;
    @Mock ReferenceNumberGenerator referenceNumberGenerator;
    @Mock EntityMapper mapper;
    @Mock RedisTemplate<String, String> redisTemplate;
    @Mock ValueOperations<String, String> valueOperations;

    @InjectMocks TransferService transferService;

    private User owner;
    private Account source;
    private Account dest;

    @BeforeEach
    void setUp() {
        owner = User.builder().id(1L).firstName("John").lastName("Doe")
            .email("john@test.com").build();

        source = Account.builder().id(1L).accountNumber("SRC001")
            .balance(new BigDecimal("5000.00"))
            .status(Account.AccountStatus.ACTIVE).user(owner).build();

        User destOwner = User.builder().id(2L).firstName("Jane").lastName("Doe")
            .email("jane@test.com").build();
        dest = Account.builder().id(2L).accountNumber("DST001")
            .balance(new BigDecimal("1000.00"))
            .status(Account.AccountStatus.ACTIVE).user(destOwner).build();

        when(redisTemplate.opsForValue()).thenReturn(valueOperations);
        when(valueOperations.get(any())).thenReturn(null);
    }

    @Test
    void successfulTransfer() {
        TransferRequest req = new TransferRequest();
        req.setSourceAccountNumber("SRC001");
        req.setDestinationAccountNumber("DST001");
        req.setAmount(new BigDecimal("500.00"));
        req.setIdempotencyKey("key-001");

        when(transactionRepository.findByIdempotencyKey("key-001")).thenReturn(Optional.empty());
        when(accountRepository.findByAccountNumberWithLock("SRC001")).thenReturn(Optional.of(source));
        when(accountRepository.findByAccountNumberWithLock("DST001")).thenReturn(Optional.of(dest));
        when(referenceNumberGenerator.generate()).thenReturn("TXN20240101000001");
        when(transactionRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        transferService.transfer(req, 1L);

        assertThat(source.getBalance()).isEqualByComparingTo("4500.00");
        assertThat(dest.getBalance()).isEqualByComparingTo("1500.00");
    }

    @Test
    void insufficientBalance_throwsException() {
        TransferRequest req = new TransferRequest();
        req.setSourceAccountNumber("SRC001");
        req.setDestinationAccountNumber("DST001");
        req.setAmount(new BigDecimal("99999.00"));
        req.setIdempotencyKey("key-002");

        when(transactionRepository.findByIdempotencyKey(any())).thenReturn(Optional.empty());
        when(accountRepository.findByAccountNumberWithLock("SRC001")).thenReturn(Optional.of(source));
        when(accountRepository.findByAccountNumberWithLock("DST001")).thenReturn(Optional.of(dest));

        assertThatThrownBy(() -> transferService.transfer(req, 1L))
            .isInstanceOf(InsufficientBalanceException.class);
    }

    @Test
    void selfTransfer_throwsException() {
        TransferRequest req = new TransferRequest();
        req.setSourceAccountNumber("SRC001");
        req.setDestinationAccountNumber("SRC001");
        req.setAmount(new BigDecimal("100.00"));
        req.setIdempotencyKey("key-003");

        when(transactionRepository.findByIdempotencyKey(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> transferService.transfer(req, 1L))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("same account");
    }

    @Test
    void notOwner_throwsException() {
        TransferRequest req = new TransferRequest();
        req.setSourceAccountNumber("SRC001");
        req.setDestinationAccountNumber("DST001");
        req.setAmount(new BigDecimal("100.00"));
        req.setIdempotencyKey("key-004");

        when(transactionRepository.findByIdempotencyKey(any())).thenReturn(Optional.empty());
        when(accountRepository.findByAccountNumberWithLock("SRC001")).thenReturn(Optional.of(source));

        assertThatThrownBy(() -> transferService.transfer(req, 999L))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("do not own");
    }

    @Test
    void duplicateIdempotencyKey_throwsException() {
        TransferRequest req = new TransferRequest();
        req.setSourceAccountNumber("SRC001");
        req.setDestinationAccountNumber("DST001");
        req.setAmount(new BigDecimal("100.00"));
        req.setIdempotencyKey("key-005");

        Transaction existing = Transaction.builder()
            .referenceNumber("TXN_EXISTING").build();

        when(transactionRepository.findByIdempotencyKey("key-005"))
            .thenReturn(Optional.of(existing));

        assertThatThrownBy(() -> transferService.transfer(req, 1L))
            .isInstanceOf(DuplicateTransactionException.class);
    }
}
