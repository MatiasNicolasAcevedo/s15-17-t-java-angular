package org.example.coworkproject.service.impl;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.configuration.security.jwt.JwtService;
import org.example.coworkproject.dto.request.LoginRequestDTO;
import org.example.coworkproject.dto.response.LoginResponseDTO;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.service.LoginService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoginServiceImpl implements LoginService {

    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    public LoginResponseDTO login(LoginRequestDTO request) {
        var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().strip(), request.password()));
        UserEntity user = (UserEntity) authentication.getPrincipal();

        return LoginResponseDTO.builder()
                .email(user.getEmail())
                .id_user(user.getId_user())
                .token(jwtService.generateToken(user))
                .fullName(user.getFullName())
                .build();
    }
}
