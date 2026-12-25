package org.example.coworkproject.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ChangePasswordRequestDTO;
import org.example.coworkproject.dto.response.UserResponseDTO;
import org.example.coworkproject.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/** `principal` is the UserEntity of the session. */
@RestController
@RequestMapping("v1/api/user")
@RequiredArgsConstructor
public class UserController {

    private static final String SELF = "#id_user == principal.id_user";

    private final UserService userService;

    @GetMapping("/listOfUsers")
    public List<UserResponseDTO> getUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/getUserById/{id_user}")
    @PreAuthorize(SELF + " or hasRole('ADMIN')")
    public UserResponseDTO findUserById(@PathVariable Long id_user) {
        return userService.findUserById(id_user);
    }

    @PutMapping("/changeUserPassword/{id_user}")
    @PreAuthorize(SELF)
    public UserResponseDTO changePassword(@PathVariable Long id_user, @Valid @RequestBody ChangePasswordRequestDTO request) {
        return userService.changeUserPassword(id_user, request);
    }

    @PutMapping("/updateUser/{id_user}")
    @PreAuthorize(SELF)
    public UserResponseDTO updateUser(@PathVariable Long id_user,
                                      @RequestParam(required = false) String fullName,
                                      @RequestParam(required = false) MultipartFile profilePicture) throws IOException {
        return userService.updateUser(id_user, fullName, profilePicture);
    }

    @DeleteMapping("/deleteUser/{id_user}")
    @PreAuthorize(SELF)
    public UserResponseDTO deleteUser(@PathVariable Long id_user) {
        return userService.deleteUser(id_user);
    }
}
