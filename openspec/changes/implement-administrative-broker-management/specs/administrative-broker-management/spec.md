# administrative-broker-management Specification

## Purpose

Controlar operações administrativas de corretoras sem permitir que o papel ADMIN atravesse o isolamento das carteiras dos usuários.

## ADDED Requirements

### Requirement: Separate broker consultation from administration
The system SHALL allow any authenticated USER or ADMIN to list and view brokers, while create, update, delete, and business revalidation operations SHALL require ADMIN.

#### Scenario: Authenticated user consults brokers
- **WHEN** a USER calls the broker list or detail endpoint with a valid access token
- **THEN** the system returns the broker data

#### Scenario: User cannot administer brokers
- **WHEN** a USER calls create, update, delete, or revalidation
- **THEN** the system returns HTTP 403 and does not mutate broker data

#### Scenario: Administrator administers brokers
- **WHEN** an ADMIN calls an administrative broker operation with valid data
- **THEN** the system executes the operation and returns the documented resource/status

### Requirement: Preserve financial integrity on deletion
The system SHALL reject broker deletion when positions, purchases, sales, or financial histories reference the broker.

#### Scenario: Broker has financial references
- **WHEN** an ADMIN requests deletion of a referenced broker
- **THEN** the system returns a conflict and preserves the broker and financial records

### Requirement: Preserve user isolation
The system SHALL not grant an ADMIN access to another user's portfolio, position, purchase, sale, or dashboard solely because of the ADMIN role.

#### Scenario: Administrator requests another user's portfolio
- **WHEN** an ADMIN requests a portfolio resource owned by another user
- **THEN** the existing ownership rule remains in force

### Requirement: Provide an administrative frontend boundary
The frontend SHALL expose `/admin`, `/admin/usuarios`, and `/admin/corretoras` only to ADMIN users, preserve authenticated broker consultation for USER, and use the existing JWT/interceptor boundary for HTTP calls.

#### Scenario: USER opens an administrative route
- **WHEN** an authenticated USER navigates directly to `/admin`
- **THEN** the frontend redirects to the normal application view without exposing administrative controls

#### Scenario: ADMIN manages resources
- **WHEN** an authenticated ADMIN opens an administrative route
- **THEN** the frontend shows the corresponding management view and calls the existing backend contracts
