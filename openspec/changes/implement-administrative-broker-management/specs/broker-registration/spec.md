# broker-registration Specification Delta

## MODIFIED Requirements

### Requirement: Register a validated broker
The system SHALL create a broker only for an authenticated ADMIN, after applying the existing CNPJ, company, address, uniqueness, and financial-market validation rules.

#### Scenario: Valid broker registration
- **WHEN** an ADMIN submits a valid, authorized broker CNPJ
- **THEN** the system stores the broker with the official company data and validation audit data

#### Scenario: CNPJ cannot be validated
- **WHEN** an ADMIN submits an invalid, unknown, inactive, or unauthorized financial institution CNPJ
- **THEN** the system rejects the registration without persisting a broker

#### Scenario: USER attempts registration
- **WHEN** an authenticated USER submits a broker registration
- **THEN** the system returns HTTP 403 and persists nothing

#### Scenario: ADMIN registers a broker
- **WHEN** an authenticated ADMIN submits a valid broker registration
- **THEN** the existing validated registration flow persists the broker

### Requirement: Validate broker address
The system SHALL validate the broker's address using the existing address integration and preserve the existing persistence behavior for the validated address.

#### Scenario: Existing CEP
- **WHEN** an ADMIN submits a registration containing a CEP returned by the address source
- **THEN** the stored broker address contains the source-provided location fields

#### Scenario: Unknown CEP
- **WHEN** the address source does not find the normalized CEP
- **THEN** the system follows the existing registration fallback behavior without changing authorization rules

### Requirement: Keep broker CNPJ unique
The system SHALL reject a registration when the normalized CNPJ is already registered.

#### Scenario: Duplicate CNPJ
- **WHEN** an ADMIN registers a CNPJ already associated with a broker
- **THEN** the system returns a duplicate-resource error and preserves the existing broker
