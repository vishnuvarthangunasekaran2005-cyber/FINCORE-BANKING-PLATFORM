package com.fincore.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data @Builder
public class BeneficiaryResponse {
    private Long id;
    private String name;
    private String accountNumber;
    private String bankName;
    private String nickname;
    private String email;
    private LocalDateTime createdAt;
}
