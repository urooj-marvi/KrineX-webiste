package com.krinix.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private String companyName;
    private String address;
    private String password;
}
