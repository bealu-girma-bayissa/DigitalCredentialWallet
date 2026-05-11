# Design Document: Credential Schema Registry & Validation

## Overview

The Credential Schema Registry provides a centralized, versioned repository for credential type definitions, enabling issuers to conform to standard schemas and verifiers to reliably parse and validate credentials. This design establishes a W3C JSON Schema-based registry with support for schema versioning, evolution, multi-language support, and comprehensive validation at both issuance and verification time. The registry serves as the source of truth for credential structure, enabling wallet apps to render credentials consistently and verifiers to enforce claim constraints.

## Architecture

```mermaid
graph TD
    A[Issuer] -->|register schema| B[Schema Registry]
    B -->|store versioned schema| C[(Schema Storage)]
    C -->|retrieve schema| D[Issuance Service]
    D -->|validate claims| E[Validation Engine]
    E -->|issue credential| F[Credential]
    
    G[Verifier] -->|fetch schema| B
    H[Verification Engine] -->|validate claims| E
    H -->|check constraints| I[Constraint Validator]
    
    J[Holder App] -->|fetch schema| B
    K[Wallet Display] -->|render credential| J
    
    L[Schema Evolution] -->|version schema| B
    M[Backward Compatibility] -->|check compatibility| L
```

## Components and Interfaces

### Component 1: Schema Registry Data Model

**Purpose**: Store credential type definitions with versioning and metadata.

**Core Entities**:

```python
class CredentialSchemaRegistry(models.Model):
    """
    Central registry for credential type schemas.
    Tracks schema versions, evolution, and publication status.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    credential_type = models.ForeignKey(
        CredentialType,
        on_delete=models.CASCADE,
        related_name="schema_registry"
    )
    
    # Schema metadata
    schema_uri = models.CharField(
        max_length=500,
        unique=True,
        help_text="Unique URI for schema (e.g., https://registry.example.com/schemas/degree/2024-01)"
    )
    schema_version = models.CharField(
        max_length=50,
        help_text="Semantic version (e.g., 1.0.0, 2.1.0)"
    )
    
    # Schema definition
    schema_json = models.JSONField(
        help_text="W3C JSON Schema definition"
    )
    
    # Versioning and lifecycle
    is_active = models.BooleanField(default=True)
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    
    # Compatibility tracking
    supersedes_version = models.CharField(
        max_length=50,
        null=True,
        blank=True,
        help_text="Previous version this schema supersedes"
    )
    is_backward_compatible = models.BooleanField(
        default=True,
        help_text="Whether this version is backward compatible with previous"
    )
    
    # Multi-language support
    language = models.CharField(
        max_length=10,
        default="en",
        help_text="Language code (e.g., en, es, fr)"
    )
    
    # Metadata
    description = models.TextField(blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_schemas"
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = "credential_schema_registry"
        unique_together = [["credential_type", "schema_version", "language"]]
        ordering = ["-created_at"]
    
    def __str__(self) -> str:
        return f"{self.credential_type.name} v{self.schema_version} ({self.language})"


class CredentialClaimDefinition(models.Model):
    """
    Defines individual claims/fields within a schema.
    Supports type definitions, constraints, and rendering hints.
    """
    
    class ClaimType(models.TextChoices):
        STRING = "string", "String"
        NUMBER = "number", "Number"
        INTEGER = "integer", "Integer"
        BOOLEAN = "boolean", "Boolean"
        DATE = "date", "Date (ISO 8601)"
        DATETIME = "datetime", "DateTime (ISO 8601)"
        ENUM = "enum", "Enumeration"
        OBJECT = "object", "Object"
        ARRAY = "array", "Array"
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    schema = models.ForeignKey(
        CredentialSchemaRegistry,
        on_delete=models.CASCADE,
        related_name="claims"
    )
    
    # Claim identity
    claim_name = models.CharField(max_length=255)
    label = models.CharField(
        max_length=255,
        help_text="Human-readable label for UI display"
    )
    
    # Type and constraints
    claim_type = models.CharField(
        max_length=20,
        choices=ClaimType.choices,
        default=ClaimType.STRING
    )
    is_required = models.BooleanField(default=False)
    
    # Constraints (stored as JSON for flexibility)
    constraints = models.JSONField(
        default=dict,
        blank=True,
        help_text='Constraints: {"minLength": 1, "maxLength": 100, "pattern": "^[A-Z]", "enum": ["A", "B"]}'
    )
    
    # Rendering hints
    render_hint = models.JSONField(
        default=dict,
        blank=True,
        help_text='UI hints: {"format": "currency", "mask": "###-##-####", "hidden": false}'
    )
    
    # Metadata
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = "credential_claim_definitions"
        unique_together = [["schema", "claim_name"]]
        ordering = ["display_order", "claim_name"]
    
    def __str__(self) -> str:
        return f"{self.schema.credential_type.name} - {self.claim_name}"


class SchemaConstraint(models.Model):
    """
    Defines complex constraints that span multiple claims or apply at schema level.
    Examples: conditional requirements, cross-field validation, business rules.
    """
    
    class ConstraintType(models.TextChoices):
        CONDITIONAL = "conditional", "Conditional Requirement"
        CROSS_FIELD = "cross_field", "Cross-Field Validation"
        BUSINESS_RULE = "business_rule", "Business Rule"
        CUSTOM = "custom", "Custom Validation"
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    schema = models.ForeignKey(
        CredentialSchemaRegistry,
        on_delete=models.CASCADE,
        related_name="constraints"
    )
    
    constraint_type = models.CharField(
        max_length=20,
        choices=ConstraintType.choices
    )
    
    # Constraint definition
    name = models.CharField(max_length=255)
    description = models.TextField()
    
    # Constraint logic (stored as JSON for flexibility)
    constraint_logic = models.JSONField(
        help_text='Logic: {"if": {"field": "degree_type", "equals": "PhD"}, "then": {"required": ["dissertation_title"]}}'
    )
    
    # Validation function reference (for custom validators)
    validator_function = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        help_text="Reference to custom validator function (e.g., 'validators.validate_ssn')"
    )
    
    class Meta:
        db_table = "schema_constraints"
        ordering = ["name"]
    
    def __str__(self) -> str:
        return f"{self.schema.credential_type.name} - {self.name}"
```

### Component 2: Schema Validation Engine

**Purpose**: Validate credentials against schema definitions at issuance and verification time.

**Interface**:

```python
class SchemaValidationEngine:
    """
    Validates credential claims against schema definitions.
    Supports both issuance-time and verification-time validation.
    """
    
    def validate_claims_against_schema(
        self,
        schema: CredentialSchemaRegistry,
        claims: dict[str, Any],
        validation_context: str = "issuance"  # "issuance" or "verification"
    ) -> ValidationResult:
        """
        Validate credential claims against schema.
        
        Preconditions:
        - schema is active and published
        - claims is a non-empty dict
        - validation_context is either "issuance" or "verification"
        
        Postconditions:
        - Returns ValidationResult with is_valid boolean
        - If invalid, includes detailed error messages per claim
        - All required claims are present
        - All claim values match type and constraints
        - All schema-level constraints are satisfied
        """
    
    def validate_claim_type(
        self,
        claim_name: str,
        claim_value: Any,
        claim_definition: CredentialClaimDefinition
    ) -> tuple[bool, str | None]:
        """
        Validate individual claim against its type definition.
        
        Preconditions:
        - claim_definition is valid and active
        - claim_value is the value to validate
        
        Postconditions:
        - Returns (is_valid, error_message)
        - Validates type, constraints, and format
        """
    
    def validate_constraints(
        self,
        schema: CredentialSchemaRegistry,
        claims: dict[str, Any]
    ) -> tuple[bool, list[str]]:
        """
        Validate schema-level constraints (conditional, cross-field, business rules).
        
        Preconditions:
        - schema has constraints defined
        - claims dict is complete
        
        Postconditions:
        - Returns (is_valid, list_of_error_messages)
        - Evaluates all constraint types
        """
    
    def get_schema_for_credential(
        self,
        credential_type: CredentialType,
        language: str = "en"
    ) -> CredentialSchemaRegistry | None:
        """
        Retrieve active published schema for credential type.
        Falls back to default language if requested language not available.
        
        Preconditions:
        - credential_type is valid
        - language is a valid language code
        
        Postconditions:
        - Returns active published schema or None
        - Prefers requested language, falls back to default
        """
```

**Validation Result Structure**:

```python
@dataclass
class ValidationResult:
    is_valid: bool
    errors: list[ValidationError] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    validated_at: datetime = field(default_factory=datetime.now)
    
    def add_error(self, claim_name: str, message: str, error_code: str):
        self.errors.append(ValidationError(
            claim_name=claim_name,
            message=message,
            error_code=error_code
        ))
    
    def to_dict(self) -> dict[str, Any]:
        return {
            "is_valid": self.is_valid,
            "error_count": len(self.errors),
            "warning_count": len(self.warnings),
            "errors": [e.to_dict() for e in self.errors],
            "warnings": self.warnings
        }

@dataclass
class ValidationError:
    claim_name: str
    message: str
    error_code: str  # e.g., "type_mismatch", "constraint_violation", "required_missing"
    
    def to_dict(self) -> dict[str, Any]:
        return {
            "claim": self.claim_name,
            "message": self.message,
            "code": self.error_code
        }
```

### Component 3: Schema Versioning & Evolution

**Purpose**: Manage schema versions, backward compatibility, and migration paths.

**Interface**:

```python
class SchemaVersioningService:
    """
    Manages schema versioning, evolution, and backward compatibility.
    """
    
    def create_schema_version(
        self,
        credential_type: CredentialType,
        schema_json: dict[str, Any],
        version: str,  # Semantic version (e.g., "1.0.0")
        language: str = "en",
        description: str = "",
        created_by: User = None
    ) -> CredentialSchemaRegistry:
        """
        Create a new schema version.
        
        Preconditions:
        - credential_type is valid
        - schema_json is valid W3C JSON Schema
        - version follows semantic versioning
        - version is unique for credential_type + language
        
        Postconditions:
        - New schema version created with is_published=False
        - Schema is not active until explicitly published
        - Returns created CredentialSchemaRegistry instance
        """
    
    def publish_schema(
        self,
        schema: CredentialSchemaRegistry,
        check_compatibility: bool = True
    ) -> bool:
        """
        Publish schema version for use in issuance and verification.
        
        Preconditions:
        - schema is valid and not already published
        - If check_compatibility=True, schema must be backward compatible
        
        Postconditions:
        - schema.is_published = True
        - schema.published_at = now()
        - Previous version of same language is deactivated
        - Returns True if successful
        """
    
    def check_backward_compatibility(
        self,
        new_schema: dict[str, Any],
        previous_schema: dict[str, Any]
    ) -> tuple[bool, list[str]]:
        """
        Check if new schema is backward compatible with previous version.
        
        Preconditions:
        - Both schemas are valid W3C JSON Schema
        
        Postconditions:
        - Returns (is_compatible, list_of_breaking_changes)
        - Breaking changes include: removed required fields, type changes, constraint tightening
        """
    
    def get_schema_migration_path(
        self,
        from_version: str,
        to_version: str,
        credential_type: CredentialType
    ) -> list[dict[str, Any]]:
        """
        Get migration path from one schema version to another.
        
        Preconditions:
        - Both versions exist for credential_type
        
        Postconditions:
        - Returns list of migration steps
        - Each step includes: from_version, to_version, transformations, breaking_changes
        """
    
    def deprecate_schema(
        self,
        schema: CredentialSchemaRegistry,
        deprecation_date: datetime = None
    ) -> None:
        """
        Mark schema as deprecated.
        
        Preconditions:
        - schema is published
        - A newer version exists
        
        Postconditions:
        - schema.is_active = False
        - Deprecation date recorded
        - New credentials cannot use deprecated schema
        """
```

### Component 4: Schema Publication & Discovery

**Purpose**: Publish schemas for wallet and verifier discovery.

**Interface**:

```python
class SchemaPublicationService:
    """
    Publishes schemas for discovery by wallet apps and verifiers.
    Supports multiple publication channels and formats.
    """
    
    def publish_schema_to_registry(
        self,
        schema: CredentialSchemaRegistry,
        publication_channel: str = "default"  # "default", "w3c", "custom"
    ) -> dict[str, Any]:
        """
        Publish schema to discovery registry.
        
        Preconditions:
        - schema is published and active
        
        Postconditions:
        - Schema is discoverable via registry API
        - Returns publication metadata including schema_uri, published_at
        """
    
    def get_schema_for_discovery(
        self,
        credential_type_name: str,
        language: str = "en"
    ) -> dict[str, Any]:
        """
        Retrieve schema for wallet/verifier discovery.
        
        Preconditions:
        - credential_type_name is valid
        
        Postconditions:
        - Returns schema with metadata suitable for discovery
        - Includes schema_uri, version, language, description
        """
    
    def list_available_schemas(
        self,
        filters: dict[str, Any] = None
    ) -> list[dict[str, Any]]:
        """
        List all available schemas for discovery.
        
        Preconditions:
        - filters may include: credential_type, language, is_active
        
        Postconditions:
        - Returns list of published schemas
        - Each schema includes: id, name, version, language, description, schema_uri
        """
    
    def export_schema_as_json_schema(
        self,
        schema: CredentialSchemaRegistry
    ) -> dict[str, Any]:
        """
        Export schema in W3C JSON Schema format.
        
        Preconditions:
        - schema is valid
        
        Postconditions:
        - Returns schema in standard JSON Schema format
        - Includes all constraints and metadata
        """
```

### Component 5: Multi-Language Schema Support

**Purpose**: Support credential schemas in multiple languages.

**Interface**:

```python
class MultiLanguageSchemaService:
    """
    Manages schema translations and multi-language support.
    """
    
    def create_schema_translation(
        self,
        base_schema: CredentialSchemaRegistry,
        language: str,
        translated_schema_json: dict[str, Any]
    ) -> CredentialSchemaRegistry:
        """
        Create translated version of schema.
        
        Preconditions:
        - base_schema is published
        - language is a valid language code
        - translated_schema_json has same structure as base_schema
        
        Postconditions:
        - New schema version created with specified language
        - Returns created CredentialSchemaRegistry instance
        """
    
    def get_schema_in_language(
        self,
        credential_type: CredentialType,
        language: str,
        fallback_language: str = "en"
    ) -> CredentialSchemaRegistry | None:
        """
        Retrieve schema in requested language with fallback.
        
        Preconditions:
        - credential_type is valid
        - language is a valid language code
        
        Postconditions:
        - Returns schema in requested language
        - Falls back to fallback_language if not available
        - Returns None if neither available
        """
    
    def list_available_languages(
        self,
        credential_type: CredentialType
    ) -> list[str]:
        """
        List all available languages for credential type.
        
        Preconditions:
        - credential_type is valid
        
        Postconditions:
        - Returns list of language codes with published schemas
        """
```

## Data Models

### Schema JSON Structure (W3C JSON Schema)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://registry.example.com/schemas/degree/2024-01",
  "title": "University Degree Credential",
  "description": "Credential representing a university degree",
  "type": "object",
  "properties": {
    "degree_type": {
      "type": "string",
      "enum": ["Bachelor", "Master", "PhD"],
      "description": "Type of degree awarded"
    },
    "field_of_study": {
      "type": "string",
      "minLength": 1,
      "maxLength": 255,
      "description": "Field of study"
    },
    "graduation_date": {
      "type": "string",
      "format": "date",
      "description": "Date of graduation (ISO 8601)"
    },
    "gpa": {
      "type": "number",
      "minimum": 0,
      "maximum": 4.0,
      "description": "Grade point average"
    },
    "institution_name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 255,
      "description": "Name of issuing institution"
    },
    "honors": {
      "type": "string",
      "enum": ["None", "Cum Laude", "Magna Cum Laude", "Summa Cum Laude"],
      "description": "Honors designation"
    }
  },
  "required": ["degree_type", "field_of_study", "graduation_date", "institution_name"],
  "additionalProperties": false
}
```

### Claim Constraints Examples

```json
{
  "string_claim": {
    "minLength": 1,
    "maxLength": 100,
    "pattern": "^[A-Za-z ]+$"
  },
  "number_claim": {
    "minimum": 0,
    "maximum": 100,
    "multipleOf": 0.5
  },
  "enum_claim": {
    "enum": ["Option A", "Option B", "Option C"]
  },
  "date_claim": {
    "format": "date",
    "minimum": "1900-01-01",
    "maximum": "2099-12-31"
  }
}
```

### Schema-Level Constraints Examples

```json
{
  "conditional_requirement": {
    "if": {
      "properties": {
        "degree_type": { "const": "PhD" }
      }
    },
    "then": {
      "required": ["dissertation_title", "advisor_name"]
    }
  },
  "cross_field_validation": {
    "description": "Graduation date must be after enrollment date",
    "validator": "validate_date_range",
    "fields": ["enrollment_date", "graduation_date"]
  }
}
```

## Correctness Properties

### Property 1: Schema Validation Completeness

**Statement**: For any credential issued against a published schema, all required claims are present and all claim values satisfy their type and constraint definitions.

**Formal Specification**:
```
∀ credential ∈ Credentials,
  ∀ schema ∈ CredentialSchemaRegistry where schema.id = credential.schema_id,
  ∀ claim_def ∈ schema.claims where claim_def.is_required = true:
    ∃ claim_value ∈ credential.claims where claim_value.name = claim_def.claim_name ∧
    validate_claim_type(claim_value, claim_def) = true ∧
    validate_constraints(claim_value, claim_def) = true
```

### Property 2: Backward Compatibility Enforcement

**Statement**: A schema version marked as backward compatible can validate all credentials issued against the previous version without modification.

**Formal Specification**:
```
∀ schema_new, schema_old ∈ CredentialSchemaRegistry where
  schema_new.supersedes_version = schema_old.version ∧
  schema_new.is_backward_compatible = true:
  ∀ credential ∈ Credentials where credential.schema_id = schema_old.id:
    validate_claims_against_schema(credential.claims, schema_new) = true
```

### Property 3: Schema Version Uniqueness

**Statement**: For each credential type and language combination, only one schema version can be active and published at any given time.

**Formal Specification**:
```
∀ credential_type ∈ CredentialType,
  ∀ language ∈ Languages:
  |{schema ∈ CredentialSchemaRegistry |
    schema.credential_type = credential_type ∧
    schema.language = language ∧
    schema.is_active = true ∧
    schema.is_published = true}| ≤ 1
```

### Property 4: Schema Publication Immutability

**Statement**: Once a schema is published, its schema_json definition cannot be modified. New versions must be created instead.

**Formal Specification**:
```
∀ schema ∈ CredentialSchemaRegistry where schema.is_published = true:
  schema.schema_json is immutable ∧
  schema.created_at is immutable ∧
  schema.version is immutable
```

### Property 5: Constraint Satisfaction

**Statement**: All schema-level constraints (conditional, cross-field, business rules) are evaluated and satisfied for every credential.

**Formal Specification**:
```
∀ credential ∈ Credentials,
  ∀ schema ∈ CredentialSchemaRegistry where schema.id = credential.schema_id,
  ∀ constraint ∈ schema.constraints:
    evaluate_constraint(credential.claims, constraint) = true
```

## Error Handling

### Error Scenario 1: Missing Required Claim

**Condition**: Credential is issued without a required claim defined in schema.

**Response**: Issuance service rejects credential creation with error code `REQUIRED_CLAIM_MISSING`.

**Recovery**: Issuer must provide the missing claim before reissuing.

### Error Scenario 2: Claim Type Mismatch

**Condition**: Claim value does not match the type defined in schema (e.g., string provided for number field).

**Response**: Validation engine returns error code `TYPE_MISMATCH` with expected and actual types.

**Recovery**: Issuer must provide value in correct type.

### Error Scenario 3: Constraint Violation

**Condition**: Claim value violates a constraint (e.g., string exceeds maxLength).

**Response**: Validation engine returns error code `CONSTRAINT_VIOLATION` with constraint details.

**Recovery**: Issuer must adjust value to satisfy constraint.

### Error Scenario 4: Schema Not Published

**Condition**: Attempt to issue credential against unpublished schema.

**Response**: Issuance service rejects with error code `SCHEMA_NOT_PUBLISHED`.

**Recovery**: Schema must be published before use.

### Error Scenario 5: Backward Compatibility Violation

**Condition**: New schema version is marked backward compatible but breaks compatibility.

**Response**: Publication service rejects with error code `BACKWARD_COMPATIBILITY_VIOLATION`.

**Recovery**: Either fix schema to maintain compatibility or mark as non-backward-compatible.

### Error Scenario 6: Schema Version Conflict

**Condition**: Attempt to create schema version that already exists.

**Response**: Service returns error code `SCHEMA_VERSION_EXISTS`.

**Recovery**: Use different version number or update existing version.

## Testing Strategy

### Unit Testing Approach

**Scope**: Individual validation functions, constraint evaluation, type checking.

**Key Test Cases**:
- Validate claim with correct type and constraints
- Validate claim with incorrect type
- Validate claim violating minLength/maxLength
- Validate claim violating enum constraint
- Validate required claim present/missing
- Evaluate conditional constraints
- Evaluate cross-field constraints
- Check backward compatibility between versions

**Coverage Goals**: >95% line coverage for validation engine and versioning service.

### Property-Based Testing Approach

**Property Test Library**: `hypothesis` (Python)

**Properties to Test**:

1. **Schema Validation Idempotence**: Validating the same claims against the same schema always produces the same result.
   ```python
   @given(claims=st.dictionaries(st.text(), st.text()))
   def test_validation_idempotence(claims):
       result1 = validate_claims_against_schema(schema, claims)
       result2 = validate_claims_against_schema(schema, claims)
       assert result1.is_valid == result2.is_valid
   ```

2. **Backward Compatibility Transitivity**: If schema B is backward compatible with A, and C is backward compatible with B, then C should be backward compatible with A.
   ```python
   @given(schema_a=..., schema_b=..., schema_c=...)
   def test_compatibility_transitivity(schema_a, schema_b, schema_c):
       if is_compatible(schema_b, schema_a) and is_compatible(schema_c, schema_b):
           assert is_compatible(schema_c, schema_a)
   ```

3. **Constraint Satisfaction Consistency**: If a claim satisfies all constraints, it should pass validation.
   ```python
   @given(claim_value=st.text(min_size=1, max_size=100))
   def test_constraint_satisfaction(claim_value):
       if satisfies_constraints(claim_value, constraints):
           assert validate_claim(claim_value, claim_def).is_valid
   ```

### Integration Testing Approach

**Scope**: End-to-end flows: schema creation → publication → issuance → verification.

**Key Test Scenarios**:
- Create schema, publish, issue credential, verify credential
- Create schema v1, issue credentials, create v2 (backward compatible), verify v1 credentials with v2 schema
- Create schema with multi-language support, issue in different languages
- Create schema with complex constraints, validate credentials
- Deprecate schema, verify new credentials cannot use deprecated schema

## Performance Considerations

**Schema Caching**: Active published schemas should be cached in-memory to avoid database queries during validation.

**Validation Performance**: Validation should complete in <100ms for typical credentials (10-20 claims).

**Schema Discovery**: Schema listing should support pagination and filtering for large registries.

**Backward Compatibility Checking**: Should be performed asynchronously during schema publication, not blocking the request.

## Security Considerations

**Schema Integrity**: Published schemas should be immutable and cryptographically signed to prevent tampering.

**Access Control**: Schema creation and publication should be restricted to authorized issuers and administrators.

**Constraint Injection**: Custom validators must be carefully validated to prevent code injection attacks.

**Schema Versioning**: Version history should be audited to track schema evolution and changes.

## Dependencies

- **W3C JSON Schema**: Standard for schema definition
- **jsonschema** (Python library): JSON Schema validation
- **Django ORM**: Database models and queries
- **Django REST Framework**: API serialization
- **hypothesis**: Property-based testing
