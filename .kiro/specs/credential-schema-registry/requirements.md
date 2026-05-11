# Requirements: Credential Schema Registry & Validation

## Overview

This document derives functional and non-functional requirements from the design document. Requirements are organized by component and include acceptance criteria for verification.

## Functional Requirements

### FR1: Schema Registry Data Model

#### FR1.1 Store Credential Type Schemas

**Requirement**: The system shall store credential type schemas with versioning, metadata, and lifecycle tracking.

**Acceptance Criteria**:
- Schema registry stores schema_uri, schema_version, schema_json, language, and publication status
- Each schema version is uniquely identified by (credential_type, schema_version, language)
- Schema can be marked as active/inactive and published/unpublished
- Schema tracks creation timestamp, creator, and update timestamp
- Backward compatibility flag is stored and tracked

**Related Design Section**: Component 1: Schema Registry Data Model

#### FR1.2 Define Credential Claims

**Requirement**: The system shall define individual claims within a schema with type, constraints, and rendering hints.

**Acceptance Criteria**:
- Each claim has: claim_name, label, claim_type, is_required, constraints, render_hint, description, display_order
- Claim types supported: string, number, integer, boolean, date, datetime, enum, object, array
- Constraints are stored as JSON and include: minLength, maxLength, pattern, enum, minimum, maximum, multipleOf
- Render hints are stored as JSON and include: format, mask, hidden
- Claims are unique within a schema (schema, claim_name)

**Related Design Section**: Component 1: Schema Registry Data Model

#### FR1.3 Define Schema-Level Constraints

**Requirement**: The system shall support complex constraints that span multiple claims or apply at schema level.

**Acceptance Criteria**:
- Schema constraints support: conditional requirements, cross-field validation, business rules, custom validation
- Each constraint has: name, description, constraint_logic (JSON), optional validator_function reference
- Constraints can reference multiple claims
- Constraint logic is evaluated during validation

**Related Design Section**: Component 1: Schema Registry Data Model

### FR2: Schema Validation Engine

#### FR2.1 Validate Claims Against Schema

**Requirement**: The system shall validate credential claims against schema definitions at issuance and verification time.

**Acceptance Criteria**:
- Validation checks: all required claims present, all claim values match type, all constraints satisfied
- Validation returns: is_valid boolean, detailed error messages per claim, warnings
- Validation context distinguishes between issuance and verification
- Validation completes in <100ms for typical credentials (10-20 claims)
- Validation is idempotent: same claims + schema always produce same result

**Related Design Section**: Component 2: Schema Validation Engine

#### FR2.2 Validate Individual Claim Types

**Requirement**: The system shall validate individual claims against their type definitions.

**Acceptance Criteria**:
- String claims: validate minLength, maxLength, pattern
- Number claims: validate minimum, maximum, multipleOf
- Integer claims: validate minimum, maximum
- Boolean claims: validate type
- Date/DateTime claims: validate format (ISO 8601), minimum, maximum
- Enum claims: validate value is in allowed list
- Object/Array claims: validate structure recursively

**Related Design Section**: Component 2: Schema Validation Engine

#### FR2.3 Validate Schema-Level Constraints

**Requirement**: The system shall evaluate and enforce schema-level constraints.

**Acceptance Criteria**:
- Conditional constraints: if condition met, then required fields apply
- Cross-field constraints: validate relationships between multiple claims
- Business rule constraints: evaluate custom logic
- Custom validators: support external validator function references
- All constraints evaluated for every credential

**Related Design Section**: Component 2: Schema Validation Engine

#### FR2.4 Retrieve Active Schema for Credential Type

**Requirement**: The system shall retrieve the active published schema for a credential type.

**Acceptance Criteria**:
- Returns active published schema for credential type
- Supports language preference with fallback to default language
- Returns None if no active schema exists
- Caches active schemas in-memory for performance

**Related Design Section**: Component 2: Schema Validation Engine

### FR3: Schema Versioning & Evolution

#### FR3.1 Create Schema Versions

**Requirement**: The system shall support creating new schema versions with semantic versioning.

**Acceptance Criteria**:
- Schema version follows semantic versioning (e.g., 1.0.0, 2.1.0)
- Version is unique for (credential_type, language)
- New schema is created with is_published=False
- Schema is not active until explicitly published
- Tracks which version is superseded by new version

**Related Design Section**: Component 3: Schema Versioning & Evolution

#### FR3.2 Publish Schema Versions

**Requirement**: The system shall publish schema versions for use in issuance and verification.

**Acceptance Criteria**:
- Publishing sets is_published=True and published_at=now()
- Only one schema version per language can be active and published
- Previous version of same language is deactivated when new version published
- Can optionally check backward compatibility before publishing
- Publishing is atomic operation

**Related Design Section**: Component 3: Schema Versioning & Evolution

#### FR3.3 Check Backward Compatibility

**Requirement**: The system shall detect breaking changes between schema versions.

**Acceptance Criteria**:
- Identifies breaking changes: removed required fields, type changes, constraint tightening
- Returns list of breaking changes with descriptions
- Backward compatible schema can validate all credentials from previous version
- Compatibility check is performed asynchronously during publication

**Related Design Section**: Component 3: Schema Versioning & Evolution

#### FR3.4 Provide Schema Migration Paths

**Requirement**: The system shall provide migration paths between schema versions.

**Acceptance Criteria**:
- Returns ordered list of migration steps from version A to version B
- Each step includes: from_version, to_version, transformations, breaking_changes
- Migration path is available for all version pairs

**Related Design Section**: Component 3: Schema Versioning & Evolution

#### FR3.5 Deprecate Schema Versions

**Requirement**: The system shall support deprecating schema versions.

**Acceptance Criteria**:
- Deprecation marks schema as inactive
- Deprecation date is recorded
- New credentials cannot use deprecated schema
- Existing credentials remain valid with deprecated schema

**Related Design Section**: Component 3: Schema Versioning & Evolution

### FR4: Schema Publication & Discovery

#### FR4.1 Publish Schema to Registry

**Requirement**: The system shall publish schemas to discovery registry.

**Acceptance Criteria**:
- Published schema is discoverable via registry API
- Publication returns metadata: schema_uri, published_at, version
- Supports multiple publication channels (default, w3c, custom)
- Published schema is immutable

**Related Design Section**: Component 4: Schema Publication & Discovery

#### FR4.2 Retrieve Schema for Discovery

**Requirement**: The system shall provide schema retrieval for wallet and verifier discovery.

**Acceptance Criteria**:
- Returns schema with metadata suitable for discovery
- Includes: schema_uri, version, language, description, credential_type
- Supports language preference with fallback
- Returns only published schemas

**Related Design Section**: Component 4: Schema Publication & Discovery

#### FR4.3 List Available Schemas

**Requirement**: The system shall list all available schemas for discovery.

**Acceptance Criteria**:
- Lists all published schemas
- Supports filtering by: credential_type, language, is_active
- Supports pagination for large registries
- Each schema includes: id, name, version, language, description, schema_uri

**Related Design Section**: Component 4: Schema Publication & Discovery

#### FR4.4 Export Schema as JSON Schema

**Requirement**: The system shall export schemas in W3C JSON Schema format.

**Acceptance Criteria**:
- Exports schema in standard JSON Schema format
- Includes all constraints and metadata
- Exported schema is valid according to JSON Schema specification
- Exported schema can be used by external validators

**Related Design Section**: Component 4: Schema Publication & Discovery

### FR5: Multi-Language Schema Support

#### FR5.1 Create Schema Translations

**Requirement**: The system shall support creating translated versions of schemas.

**Acceptance Criteria**:
- Translated schema has same structure as base schema
- Translated schema is created with specified language code
- Translated schema version matches base schema version
- Translated schema is unique for (credential_type, version, language)

**Related Design Section**: Component 5: Multi-Language Schema Support

#### FR5.2 Retrieve Schema in Requested Language

**Requirement**: The system shall retrieve schemas in requested language with fallback.

**Acceptance Criteria**:
- Returns schema in requested language if available
- Falls back to fallback_language (default: "en") if requested language not available
- Returns None if neither requested nor fallback language available
- Fallback is transparent to caller

**Related Design Section**: Component 5: Multi-Language Schema Support

#### FR5.3 List Available Languages

**Requirement**: The system shall list all available languages for a credential type.

**Acceptance Criteria**:
- Returns list of language codes with published schemas
- Only includes languages with active published schemas
- List is sorted alphabetically

**Related Design Section**: Component 5: Multi-Language Schema Support

## Non-Functional Requirements

### NFR1: Performance

#### NFR1.1 Validation Performance

**Requirement**: Schema validation shall complete in <100ms for typical credentials.

**Acceptance Criteria**:
- Validation of 10-20 claims completes in <100ms
- Validation performance is consistent across multiple runs
- Performance is measured with typical constraint complexity

**Related Design Section**: Performance Considerations

#### NFR1.2 Schema Caching

**Requirement**: Active published schemas shall be cached in-memory.

**Acceptance Criteria**:
- Active schemas are cached after first retrieval
- Cache is invalidated when schema is updated or published
- Cache hit rate >95% for typical workloads

**Related Design Section**: Performance Considerations

#### NFR1.3 Schema Discovery Performance

**Requirement**: Schema listing shall support pagination and filtering.

**Acceptance Criteria**:
- Schema listing supports page size and offset parameters
- Filtering by credential_type, language, is_active is efficient
- Listing 1000+ schemas completes in <1 second

**Related Design Section**: Performance Considerations

### NFR2: Security

#### NFR2.1 Schema Integrity

**Requirement**: Published schemas shall be immutable and cryptographically signed.

**Acceptance Criteria**:
- Published schema_json cannot be modified
- Schema is cryptographically signed to prevent tampering
- Signature is verified on retrieval
- Signature verification fails if schema is tampered with

**Related Design Section**: Security Considerations

#### NFR2.2 Access Control

**Requirement**: Schema creation and publication shall be restricted to authorized users.

**Acceptance Criteria**:
- Only authorized issuers can create schemas
- Only administrators can publish schemas
- Access control is enforced at API level
- Audit log tracks all schema operations

**Related Design Section**: Security Considerations

#### NFR2.3 Constraint Injection Prevention

**Requirement**: Custom validators shall be validated to prevent code injection.

**Acceptance Criteria**:
- Custom validator references are validated against whitelist
- Validator function is executed in sandboxed environment
- Validator output is validated before use
- Injection attempts are logged and rejected

**Related Design Section**: Security Considerations

#### NFR2.4 Schema Versioning Audit

**Requirement**: Schema version history shall be audited.

**Acceptance Criteria**:
- All schema changes are logged with timestamp and user
- Schema version history is immutable
- Audit log includes: created_by, created_at, changes, reason
- Audit log is queryable for compliance

**Related Design Section**: Security Considerations

### NFR3: Reliability

#### NFR3.1 Schema Validation Consistency

**Requirement**: Schema validation shall be consistent and deterministic.

**Acceptance Criteria**:
- Same claims + schema always produce same validation result
- Validation result is independent of execution order
- Validation is thread-safe

**Related Design Section**: Correctness Properties

#### NFR3.2 Backward Compatibility Enforcement

**Requirement**: Backward compatible schemas shall validate all previous credentials.

**Acceptance Criteria**:
- Credentials issued against previous schema version validate against new schema
- Backward compatibility is verified before marking schema as compatible
- Backward compatibility is maintained through schema evolution

**Related Design Section**: Correctness Properties

#### NFR3.3 Schema Version Uniqueness

**Requirement**: Only one schema version per credential type and language can be active.

**Acceptance Criteria**:
- Database constraint enforces unique (credential_type, language, is_active=true, is_published=true)
- Application logic prevents duplicate active schemas
- Uniqueness is maintained during concurrent operations

**Related Design Section**: Correctness Properties

### NFR4: Usability

#### NFR4.1 Schema Discovery

**Requirement**: Schemas shall be easily discoverable by wallet and verifier apps.

**Acceptance Criteria**:
- Schema discovery API is well-documented
- Schema metadata includes human-readable descriptions
- Schema listing includes examples and use cases
- Discovery API supports filtering and search

**Related Design Section**: Component 4: Schema Publication & Discovery

#### NFR4.2 Multi-Language Support

**Requirement**: Schemas shall support multiple languages for international use.

**Acceptance Criteria**:
- Schemas can be created in any language
- Language fallback is transparent to users
- Language selection is available in wallet and verifier apps
- Language-specific constraints are respected

**Related Design Section**: Component 5: Multi-Language Schema Support

## Integration Requirements

### IR1: Integration with Issuance Service

**Requirement**: Schema validation shall be integrated into the issuance workflow.

**Acceptance Criteria**:
- Issuance service retrieves schema before issuing credential
- Issuance service validates claims against schema
- Issuance is rejected if validation fails
- Validation errors are returned to issuer with details

**Related Design Section**: Component 2: Schema Validation Engine

### IR2: Integration with Verification Service

**Requirement**: Schema validation shall be integrated into the verification workflow.

**Acceptance Criteria**:
- Verification service retrieves schema for credential type
- Verification service validates claims against schema
- Verification includes backward compatibility check
- Verification result includes schema validation status

**Related Design Section**: Component 2: Schema Validation Engine

### IR3: Integration with Wallet App

**Requirement**: Wallet app shall retrieve and use schemas for credential display.

**Acceptance Criteria**:
- Wallet app retrieves schema for credential type
- Wallet app uses schema metadata for rendering
- Wallet app supports multi-language schema display
- Wallet app caches schemas locally

**Related Design Section**: Component 4: Schema Publication & Discovery

### IR4: Integration with Verifier App

**Requirement**: Verifier app shall retrieve and use schemas for claim validation.

**Acceptance Criteria**:
- Verifier app retrieves schema for credential type
- Verifier app uses schema constraints for validation
- Verifier app displays schema-based validation results
- Verifier app supports multi-language schema display

**Related Design Section**: Component 4: Schema Publication & Discovery

## API Requirements

### API1: Schema Management API

**Endpoints**:
- `POST /api/schemas` - Create new schema version
- `GET /api/schemas/{schema_id}` - Retrieve schema
- `PUT /api/schemas/{schema_id}` - Update schema metadata
- `POST /api/schemas/{schema_id}/publish` - Publish schema
- `POST /api/schemas/{schema_id}/deprecate` - Deprecate schema
- `GET /api/schemas` - List schemas with filtering and pagination

**Authentication**: Required for all endpoints

**Authorization**: Schema creation/publication restricted to authorized users

### API2: Schema Discovery API

**Endpoints**:
- `GET /api/schemas/discovery` - List available schemas for discovery
- `GET /api/schemas/discovery/{credential_type}` - Get schema for credential type
- `GET /api/schemas/discovery/{credential_type}/languages` - List available languages

**Authentication**: Optional (public discovery)

**Authorization**: None (public read access)

### API3: Schema Validation API

**Endpoints**:
- `POST /api/schemas/{schema_id}/validate` - Validate claims against schema
- `POST /api/schemas/validate-compatibility` - Check backward compatibility

**Authentication**: Required

**Authorization**: None (any authenticated user)

## Data Requirements

### DR1: Schema Storage

**Requirement**: Schemas shall be stored in database with full history.

**Acceptance Criteria**:
- All schema versions are stored permanently
- Schema history is queryable
- Schema storage supports large JSON documents (>1MB)
- Schema storage is indexed for efficient retrieval

### DR2: Audit Trail

**Requirement**: All schema operations shall be audited.

**Acceptance Criteria**:
- Schema creation, publication, deprecation are logged
- Audit log includes: timestamp, user, operation, changes
- Audit log is immutable
- Audit log is queryable for compliance

## Compliance Requirements

### CR1: W3C JSON Schema Compliance

**Requirement**: Schemas shall comply with W3C JSON Schema specification.

**Acceptance Criteria**:
- Schemas are valid according to JSON Schema Draft 2020-12
- Schemas can be validated by standard JSON Schema validators
- Schemas include $schema and $id fields

### CR2: Verifiable Credentials Data Model Compliance

**Requirement**: Schema design shall align with W3C Verifiable Credentials Data Model.

**Acceptance Criteria**:
- Schema structure supports VC data model
- Schema can represent credential claims as defined in VC spec
- Schema supports proof configurations as defined in VC spec
