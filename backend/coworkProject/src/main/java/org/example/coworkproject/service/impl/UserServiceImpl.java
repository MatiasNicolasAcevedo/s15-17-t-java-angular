package org.example.coworkproject.service.impl;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ChangePasswordRequestDTO;
import org.example.coworkproject.dto.request.RegisterRequestDTO;
import org.example.coworkproject.dto.response.UserResponseDTO;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.exception.InvalidFieldException;
import org.example.coworkproject.exception.ObjectNotFoundException;
import org.example.coworkproject.helper.ImageHelper;
import org.example.coworkproject.mapper.UserMapper;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private static final int MAX_NAME = 50;

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final ImageHelper imageHelper;

    @Override
    public UserResponseDTO changeUserPassword(Long id_user, ChangePasswordRequestDTO request) {
        UserEntity user = find(id_user);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new InvalidFieldException("currentPassword", "No es tu contraseña actual.");
        }
        if (request.password().equals(request.currentPassword())) {
            throw new InvalidFieldException("password", "Elegí una contraseña distinta de la actual.");
        }
        user.setPassword(passwordEncoder.encode(request.password()));
        return userMapper.userToUserResponseDTO(userRepository.save(user));
    }

    @Override
    public List<UserResponseDTO> getAllUsers() {
        return userMapper.toUserResponseListDTO(userRepository.findAll());
    }

    @Override
    public UserResponseDTO findUserById(Long id_user) {
        return userMapper.userToUserResponseDTO(find(id_user));
    }

    @Override
    @Transactional(rollbackFor = IOException.class)
    public UserResponseDTO updateUser(Long id_user, String fullName, MultipartFile profilePicture) throws IOException {
        UserEntity user = find(id_user);
        if (fullName != null) {
            String name = fullName.strip();
            if (name.isEmpty()) {
                throw new InvalidFieldException("fullName", "Ingresá tu nombre.");
            }
            if (name.length() > MAX_NAME) {
                throw new InvalidFieldException("fullName", "El nombre no puede tener más de 50 caracteres.");
            }
            if (!name.matches(RegisterRequestDTO.NAME_PATTERN)) {
                throw new InvalidFieldException("fullName", RegisterRequestDTO.NAME_MESSAGE);
            }
            user.setFullName(name);
        }
        if (profilePicture != null) {
            String previous = user.getProfilePicture();
            user.setProfilePicture(imageHelper.save(profilePicture));
            imageHelper.delete(previous);
        }
        return userMapper.userToUserResponseDTO(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponseDTO deleteUser(Long id_user) {
        UserEntity user = find(id_user);
        userRepository.delete(user);
        imageHelper.delete(user.getProfilePicture());
        return userMapper.userToUserResponseDTO(user);
    }

    private UserEntity find(Long id_user) {
        return userRepository.findById(id_user)
                .orElseThrow(() -> new ObjectNotFoundException("No encontramos ese usuario."));
    }
}
