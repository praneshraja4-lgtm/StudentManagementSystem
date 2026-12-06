
package com.example.StudentManagementSystem.controller;

import com.example.StudentManagementSystem.dto.LoginRequest;
import com.example.StudentManagementSystem.dto.LoginResponse;
import com.example.StudentManagementSystem.model.UserAccount;
import com.example.StudentManagementSystem.repository.UserAccountRepository;
import com.example.StudentManagementSystem.service.UserAccountService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserAccountService userAccountService;
    private final UserAccountRepository userAccountRepository;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(
            UserAccountService userAccountService,
            UserAccountRepository userAccountRepository,
            AuthenticationManager authenticationManager,
            SecurityContextRepository securityContextRepository) {

        this.userAccountService = userAccountService;
        this.userAccountRepository = userAccountRepository;
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
    }

    // Staff and Student login
    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        SecurityContext context =
                SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        securityContextRepository.saveContext(
                context, httpRequest, httpResponse
        );

        UserAccount account = userAccountRepository
                .findByUsername(request.getUsername())
                .orElseThrow();

        Long studentId = null;

        if ("STUDENT".equals(account.getRole())
                && account.getStudent() != null) {
            studentId = account.getStudent().getId();
        }

        return new LoginResponse(
                account.getUsername(),
                account.getRole(),
                studentId
        );
    }

    // Check current login session
    @GetMapping("/me")
    public LoginResponse getCurrentUser(Authentication authentication) {

        UserAccount account = userAccountRepository
                .findByUsername(authentication.getName())
                .orElseThrow();

        Long studentId = null;

        if ("STUDENT".equals(account.getRole())
                && account.getStudent() != null) {
            studentId = account.getStudent().getId();
        }

        return new LoginResponse(
                account.getUsername(),
                account.getRole(),
                studentId
        );
    }

    // Staff creates a student account
    @PostMapping("/create-student")
    public ResponseEntity<String> createStudentAccount(
            @RequestParam Long studentId,
            @RequestParam String username,
            @RequestParam String password) {

        userAccountService.createStudentAccount(
                studentId, username, password
        );

        return ResponseEntity.ok(
                "Student account created successfully"
        );
    }

    // Logout
    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            HttpServletRequest request,
            HttpServletResponse response) {

        new SecurityContextLogoutHandler().logout(
                request,
                response,
                SecurityContextHolder.getContext().getAuthentication()
        );

        return ResponseEntity.ok("Logged out successfully");
    }
}
