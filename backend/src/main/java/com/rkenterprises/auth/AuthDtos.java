package com.rkenterprises.auth;

import com.rkenterprises.user.Role;
import com.rkenterprises.user.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @Size(max = 160) String companyName,
            @Size(max = 30) String gstNumber,
            @Size(max = 30) String phone
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UserDto(
            UUID id,
            String name,
            String email,
            Role role,
            String companyName,
            String gstNumber,
            String phone
    ) {
        public static UserDto from(User u) {
            return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole(),
                    u.getCompanyName(), u.getGstNumber(), u.getPhone());
        }
    }

    public record AuthResponse(String token, UserDto user) {}
}
