package com.example.carteirainvestimento.dto.corretora;

import jakarta.validation.constraints.NotBlank;

public record CorretoraUpdateRequest(
        @NotBlank String numero,
        String complemento,
        String email,
        String telefone,
        String website) {
}
