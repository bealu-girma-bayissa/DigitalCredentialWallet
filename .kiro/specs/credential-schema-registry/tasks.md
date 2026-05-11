# Tasks: Credential Schema Registry & Validation

## Phase 1: Backend - Schema Registry Data Model

### 1.1 Create Django Models for Schema Registry

- [ ] 1.1 Create CredentialSchemaRegistry model with fields: schema_uri, schema_version, schema_json, language, is_active, is_published, published_at, supersedes_version, is_backward_compatible, description, created_by, created_at, updated_at
- [ ] 1.2 Create CredentialClaimDefinition model with fields: claim_name, label, claim_type, is_required, constraints, render_hint, description, display_order
- [ ] 1.3 Create SchemaConstraint model with fields: constraint_type, name, description, constraint_logic, validator_function
- [ ] 1.4 Add database migrations for new models
- [ ] 1.5 Add unique constraints: (credential_type, schema_version, language) for CredentialSchemaRegistry
- [ ] 1.6 Add unique constraints: (schema, claim_name) for CredentialClaimDefinition
- [ ] 1.7 Add indexes on: schema_uri, credential_type, is_active, is_published, language

### 1.2 Create Schema Registry Serializers

- [ ] 1.8 Create CredentialSchemaRegistrySerializer for API responses
- [ ] 1.9 Create CredentialSchemaRegistryCreateSerializer for schema creation
- [ ] 1.10 Create CredentialClaimDefinitionSerializer for claim responses
- [ ] 1.11 Create SchemaConstraintSerializer for constraint responses
- [ ] 1.12 Add validation for schema_json (must be valid W3C JSON Schema)
- [ ] 1.13 Add validation for semantic versioning format

### 1.3 Create Schema Registry API Views

- [ ] 1.14 Create SchemaRegistryListCreateView (GET /api/schemas, POST /api/schemas)
- [ ] 1.15 Create SchemaRegistryDetailView (GET /api/schemas/{id}, PUT /api/schemas/{id})
- [ ] 1.16 Create SchemaPublishView (POST /api/schemas/{id}/publish)
- [ ] 1.17 Create SchemaDeprecateView (POST /api/schemas/{id}/deprecate)
- [ ] 1.18 Add permission checks: only authorized users can create/publish schemas
- [ ] 1.19 Add audit logging for all schema operations

## Phase 2: Backend - Schema Validation Engine

### 2.1 Create Validation Engine Core

- [ ] 2.1 Create SchemaValidationEngine class with method: validate_claims_against_schema()
- [ ] 2.2 Implement ValidationResult dataclass with: is_valid, errors, warnings, validated_at
- [ ] 2.3 Implement ValidationError dataclass with: claim_name, message, error_code
- [ ] 2.4 Create validate_claim_type() method for individual claim validation
- [ ] 2.5 Create validate_constraints() method for schema-level constraint validation
- [ ] 2.6 Create get_schema_for_credential() method to retrieve active schema

### 2.2 Implement Claim Type Validators

- [ ] 2.7 Implement string type validator (minLength, maxLength, pattern)
- [ ] 2.8 Implement number type validator (minimum, maximum, multipleOf)
- [ ] 2.9 Implement integer type validator (minimum, maximum)
- [ ] 2.10 Implement boolean type validator
- [ ] 2.11 Implement date type validator (format, minimum, maximum)
- [ ] 2.12 Implement datetime type validator (format, minimum, maximum)
- [ ] 2.13 Implement enum type validator (allowed values)
- [ ] 2.14 Implement object type validator (recursive validation)
- [ ] 2.15 Implement array type validator (recursive validation)

### 2.3 Implement Constraint Validators

- [ ] 2.16 Implement conditional constraint validator (if-then logic)
- [ ] 2.17 Implement cross-field constraint validator (multi-claim validation)
- [ ] 2.18 Implement business rule constraint validator
- [ ] 2.19 Implement custom validator function executor (with sandboxing)
- [ ] 2.20 Add constraint injection prevention (whitelist validation)

### 2.4 Integrate Validation into Issuance Service

- [ ] 2.21 Update IssuanceService.issue_credential() to validate claims against schema
- [ ] 2.22 Reject issuance if validation fails with detailed error messages
- [ ] 2.23 Add validation context parameter (issuance vs verification)
- [ ] 2.24 Add validation result to issuance response

### 2.5 Integrate Validation into Verification Service

- [ ] 2.25 Update VerificationService to retrieve schema for credential type
- [ ] 2.26 Update VerificationService to validate claims against schema
- [ ] 2.27 Add backward compatibility check during verification
- [ ] 2.28 Include validation result in verification response

## Phase 3: Backend - Schema Versioning & Evolution

### 3.1 Create Versioning Service

- [ ] 3.1 Create SchemaVersioningService class
- [ ] 3.2 Implement create_schema_version() method
- [ ] 3.3 Implement publish_schema() method
- [ ] 3.4 Implement check_backward_compatibility() method
- [ ] 3.5 Implement get_schema_migration_path() method
- [ ] 3.6 Implement deprecate_schema() method

### 3.2 Implement Backward Compatibility Checking

- [ ] 3.7 Detect removed required fields
- [ ] 3.8 Detect type changes
- [ ] 3.9 Detect constraint tightening (e.g., maxLength reduction)
- [ ] 3.10 Generate list of breaking changes with descriptions
- [ ] 3.11 Verify backward compatible schema validates all previous credentials

### 3.3 Implement Schema Migration

- [ ] 3.12 Create migration path generator
- [ ] 3.13 Generate ordered list of migration steps
- [ ] 3.14 Include transformations for each step
- [ ] 3.15 Include breaking changes for each step

### 3.4 Implement Schema Lifecycle Management

- [ ] 3.16 Enforce only one active published schema per (credential_type, language)
- [ ] 3.17 Deactivate previous version when new version published
- [ ] 3.18 Prevent new credentials from using deprecated schemas
- [ ] 3.19 Allow existing credentials to remain valid with deprecated schemas

## Phase 4: Backend - Schema Publication & Discovery

### 4.1 Create Publication Service

- [ ] 4.1 Create SchemaPublicationService class
- [ ] 4.2 Implement publish_schema_to_registry() method
- [ ] 4.3 Implement get_schema_for_discovery() method
- [ ] 4.4 Implement list_available_schemas() method
- [ ] 4.5 Implement export_schema_as_json_schema() method

### 4.2 Create Discovery API

- [ ] 4.6 Create SchemaDiscoveryListView (GET /api/schemas/discovery)
- [ ] 4.7 Create SchemaDiscoveryDetailView (GET /api/schemas/discovery/{credential_type})
- [ ] 4.8 Create SchemaLanguagesView (GET /api/schemas/discovery/{credential_type}/languages)
- [ ] 4.9 Add filtering support: credential_type, language, is_active
- [ ] 4.10 Add pagination support for large schema lists
- [ ] 4.11 Make discovery API public (no authentication required)

### 4.3 Implement Schema Caching

- [ ] 4.12 Implement in-memory cache for active published schemas
- [ ] 4.13 Cache invalidation on schema update/publish
- [ ] 4.14 Implement cache hit/miss metrics
- [ ] 4.15 Set cache TTL to 1 hour with manual invalidation

## Phase 5: Backend - Multi-Language Support

### 5.1 Create Multi-Language Service

- [ ] 5.1 Create MultiLanguageSchemaService class
- [ ] 5.2 Implement create_schema_translation() method
- [ ] 5.3 Implement get_schema_in_language() method with fallback
- [ ] 5.4 Implement list_available_languages() method

### 5.2 Implement Language Fallback

- [ ] 5.5 Implement fallback logic: requested language → default language (en) → None
- [ ] 5.6 Make fallback transparent to callers
- [ ] 5.7 Log language fallback events for monitoring

### 5.3 Add Language Support to APIs

- [ ] 5.8 Add language parameter to schema retrieval endpoints
- [ ] 5.9 Add language parameter to discovery endpoints
- [ ] 5.10 Add language filtering to schema list endpoint

## Phase 6: Backend - Testing

### 6.1 Unit Tests - Schema Models

- [ ] 6.1 Test CredentialSchemaRegistry model creation and validation
- [ ] 6.2 Test CredentialClaimDefinition model creation and validation
- [ ] 6.3 Test SchemaConstraint model creation and validation
- [ ] 6.4 Test unique constraints enforcement
- [ ] 6.5 Test foreign key relationships

### 6.2 Unit Tests - Validation Engine

- [ ] 6.6 Test string type validation (minLength, maxLength, pattern)
- [ ] 6.7 Test number type validation (minimum, maximum, multipleOf)
- [ ] 6.8 Test enum type validation
- [ ] 6.9 Test date type validation
- [ ] 6.10 Test required claim validation
- [ ] 6.11 Test conditional constraint validation
- [ ] 6.12 Test cross-field constraint validation
- [ ] 6.13 Test validation idempotence (same input always produces same output)

### 6.3 Unit Tests - Versioning Service

- [ ] 6.14 Test schema version creation with semantic versioning
- [ ] 6.15 Test schema publication
- [ ] 6.16 Test backward compatibility detection
- [ ] 6.17 Test breaking change identification
- [ ] 6.18 Test schema migration path generation
- [ ] 6.19 Test schema deprecation

### 6.4 Unit Tests - Publication Service

- [ ] 6.20 Test schema publication to registry
- [ ] 6.21 Test schema retrieval for discovery
- [ ] 6.22 Test schema listing with filtering
- [ ] 6.23 Test schema export as JSON Schema

### 6.5 Unit Tests - Multi-Language Service

- [ ] 6.24 Test schema translation creation
- [ ] 6.25 Test schema retrieval in requested language
- [ ] 6.26 Test language fallback logic
- [ ] 6.27 Test available languages listing

### 6.6 Integration Tests

- [ ] 6.28 Test end-to-end: create schema → publish → issue credential → verify
- [ ] 6.29 Test schema versioning: create v1 → issue → create v2 (backward compatible) → verify v1 credentials with v2
- [ ] 6.30 Test multi-language: create schema in en, es, fr → issue in different languages → verify
- [ ] 6.31 Test schema discovery: publish schema → retrieve via discovery API → validate format

### 6.7 Property-Based Tests

- [ ] 6.32 Test validation idempotence: validate(claims, schema) always produces same result
- [ ] 6.33 Test backward compatibility transitivity: if B compatible with A and C compatible with B, then C compatible with A
- [ ] 6.34 Test constraint satisfaction: if claim satisfies constraints, validation passes
- [ ] 6.35 Test schema version uniqueness: only one active published schema per (credential_type, language)

## Phase 7: Holder App - Schema Integration

### 7.1 Implement Schema Retrieval

- [ ] 7.1 Create schema service in holder app to fetch schemas from backend
- [ ] 7.2 Implement schema caching in holder app (local storage)
- [ ] 7.3 Implement schema cache invalidation (TTL-based)
- [ ] 7.4 Add error handling for schema retrieval failures

### 7.2 Implement Schema-Based Rendering

- [ ] 7.5 Update credential display to use schema metadata
- [ ] 7.6 Use claim labels from schema for display
- [ ] 7.7 Use render hints from schema for formatting (currency, date format, etc.)
- [ ] 7.8 Use display_order from schema for claim ordering
- [ ] 7.9 Hide claims marked as hidden in render_hint

### 7.3 Implement Multi-Language Support

- [ ] 7.10 Add language selection to holder app settings
- [ ] 7.11 Retrieve schemas in selected language
- [ ] 7.12 Implement language fallback to English
- [ ] 7.13 Display language preference in credential view

### 7.4 Testing

- [ ] 7.14 Test schema retrieval and caching
- [ ] 7.15 Test credential rendering with schema metadata
- [ ] 7.16 Test multi-language credential display
- [ ] 7.17 Test error handling for missing schemas

## Phase 8: Verifier App - Schema Integration

### 8.1 Implement Schema Retrieval

- [ ] 8.1 Create schema service in verifier app to fetch schemas from backend
- [ ] 8.2 Implement schema caching in verifier app
- [ ] 8.3 Implement schema cache invalidation
- [ ] 8.4 Add error handling for schema retrieval failures

### 8.2 Implement Schema-Based Validation

- [ ] 8.5 Update verification to retrieve schema for credential type
- [ ] 8.6 Use schema constraints for claim validation
- [ ] 8.7 Display validation results based on schema constraints
- [ ] 8.8 Show which claims are required vs optional

### 8.3 Implement Multi-Language Support

- [ ] 8.9 Add language selection to verifier app settings
- [ ] 8.10 Retrieve schemas in selected language
- [ ] 8.11 Implement language fallback to English
- [ ] 8.12 Display language preference in verification view

### 8.4 Testing

- [ ] 8.13 Test schema retrieval and caching
- [ ] 8.14 Test schema-based claim validation
- [ ] 8.15 Test multi-language schema display
- [ ] 8.16 Test error handling for missing schemas

## Phase 9: Documentation & Deployment

### 9.1 API Documentation

- [ ] 9.1 Document schema management API endpoints
- [ ] 9.2 Document schema discovery API endpoints
- [ ] 9.3 Document schema validation API endpoints
- [ ] 9.4 Add API examples for common use cases
- [ ] 9.5 Document error codes and responses

### 9.2 Developer Documentation

- [ ] 9.6 Document schema registry architecture
- [ ] 9.7 Document schema validation engine
- [ ] 9.8 Document schema versioning strategy
- [ ] 9.9 Document multi-language support
- [ ] 9.10 Provide schema creation guide for issuers

### 9.3 Deployment

- [ ] 9.11 Create database migration scripts
- [ ] 9.12 Create deployment checklist
- [ ] 9.13 Create rollback procedures
- [ ] 9.14 Create monitoring and alerting setup

### 9.4 Migration from Existing System

- [ ] 9.15 Create migration script for existing credential types to new schema registry
- [ ] 9.16 Create validation for migrated schemas
- [ ] 9.17 Create rollback procedure for migration
- [ ] 9.18 Test migration with production data

## Summary

**Total Tasks**: 9 phases, 18 sections, 150+ individual tasks

**Estimated Timeline**:
- Phase 1-2 (Backend Core): 2-3 weeks
- Phase 3-5 (Versioning & Discovery): 2-3 weeks
- Phase 6 (Testing): 1-2 weeks
- Phase 7-8 (App Integration): 2-3 weeks
- Phase 9 (Documentation & Deployment): 1 week

**Total Estimated Duration**: 8-12 weeks

**Dependencies**:
- Phases 1-2 are prerequisites for all other phases
- Phase 6 (Testing) should run in parallel with Phases 3-5
- Phases 7-8 depend on Phases 1-5 completion
- Phase 9 depends on all other phases
