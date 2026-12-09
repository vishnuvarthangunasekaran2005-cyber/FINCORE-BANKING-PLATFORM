package com.fincore.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class BeneficiaryRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Account number is required")
    private String accountNumber;

    private String bankName;
    private String nickname;
    private String email;
}
