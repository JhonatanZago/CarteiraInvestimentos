# Spec Delta

## Purpose

Permitir autenticação real no cliente React com a mesma sessão, segurança e separação de permissões do frontend Angular existente.

## ADDED Requirements

### Requirement: Authenticate through the existing API
The client SHALL submit login and registration data only to the existing versioned authentication API and SHALL show server validation errors without exposing credentials.

#### Scenario: Successful login
- **WHEN** valid credentials are submitted
- **THEN** the session is established and the user is navigated to the portfolio overview

#### Scenario: Invalid credentials
- **WHEN** the authentication API rejects the credentials
- **THEN** the login screen remains visible with a user-readable error and no protected navigation

### Requirement: Refresh and clear sessions safely
The client SHALL send credentials according to the existing cookie and Bearer-token contract, retry an expired protected request once after refresh, and clear local session state when refresh fails.

#### Scenario: Expired access token
- **WHEN** a protected request returns `401` and refresh succeeds
- **THEN** the original request is retried with the refreshed access token

#### Scenario: Refresh rejected
- **WHEN** refresh fails after a protected `401`
- **THEN** the client clears the session and redirects to login

### Requirement: Enforce role permissions
The client SHALL allow authenticated USER and ADMIN users to access permitted routes and SHALL prevent USER access to administrative routes.

#### Scenario: USER opens admin route
- **WHEN** an authenticated USER opens `/admin`
- **THEN** the client redirects to the portfolio overview without requesting administrative data
