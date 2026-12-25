package org.example.coworkproject.service.impl;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.configuration.security.jwt.JwtService;
import org.example.coworkproject.dto.request.RegisterRequestDTO;
import org.example.coworkproject.dto.response.RegisterResponseDTO;
import org.example.coworkproject.entity.Role;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.exception.EmailTakenException;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.service.RegisterService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class RegisterServiceImpl implements RegisterService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Override
    public RegisterResponseDTO register(RegisterRequestDTO request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new EmailTakenException();
        }

        UserEntity user = UserEntity.builder()
                .email(request.email().toLowerCase(Locale.ROOT))
                .password(passwordEncoder.encode(request.password()))
                .fullName(request.fullName().strip())
                .role(Role.USER)
                .build();
        try {
            userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            // Two sign-ups with the same email at the same time
            throw new EmailTakenException();
        }

        return RegisterResponseDTO.builder()
                .id(user.getId_user())
                .fullName(user.getFullName())
                .token(jwtService.generateToken(user))
                .email(user.getEmail())
                .build();
    }
}
