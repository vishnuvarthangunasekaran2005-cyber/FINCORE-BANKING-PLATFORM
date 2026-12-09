package com.fincore.service;

import com.fincore.dto.request.BeneficiaryRequest;
import com.fincore.dto.response.BeneficiaryResponse;
import com.fincore.entity.*;
import com.fincore.exception.*;
import com.fincore.mapper.EntityMapper;
import com.fincore.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final EntityMapper mapper;

    public List<BeneficiaryResponse> getUserBeneficiaries(Long userId) {
        return beneficiaryRepository.findByUserId(userId)
            .stream().map(mapper::toBeneficiaryResponse).toList();
    }

    @Transactional
    public BeneficiaryResponse addBeneficiary(Long userId, BeneficiaryRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!accountRepository.existsByAccountNumber(request.getAccountNumber())) {
            throw new BadRequestException("Account number does not exist in the system");
        }

        Beneficiary b = Beneficiary.builder()
            .name(request.getName())
            .accountNumber(request.getAccountNumber())
            .bankName(request.getBankName())
            .nickname(request.getNickname())
            .email(request.getEmail())
            .user(user)
            .build();

        return mapper.toBeneficiaryResponse(beneficiaryRepository.save(b));
    }

    @Transactional
    public BeneficiaryResponse updateBeneficiary(Long userId, Long id, BeneficiaryRequest request) {
        Beneficiary b = beneficiaryRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found"));

        b.setName(request.getName());
        b.setAccountNumber(request.getAccountNumber());
        b.setBankName(request.getBankName());
        b.setNickname(request.getNickname());
        b.setEmail(request.getEmail());

        return mapper.toBeneficiaryResponse(beneficiaryRepository.save(b));
    }

    @Transactional
    public void deleteBeneficiary(Long userId, Long id) {
        Beneficiary b = beneficiaryRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found"));
        beneficiaryRepository.delete(b);
    }
}
