package com.fincore.dto.response;

import com.fincore.entity.User;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data @Builder
public class UserResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String address;
    private User.Role role;
    private User.UserStatus status;
    private LocalDateTime createdAt;
}
