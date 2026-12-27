/*
  Inventra ERP - SQL Server baseline schema
    SQL SERVER ONLY: Target SQL Server 2019+ (Azure SQL compatible). Do NOT run on PostgreSQL.
    Safe bootstrap: creates missing tables/columns/indexes and seeds missing lookup rows; never drops data.
    Every application table receives nullable CreatedBy/ModifiedBy user-ID columns and FKs.
  Apply through a reviewed deployment pipeline. For subsequent changes, use EF Core
  migrations or versioned forward-only SQL migrations; do not edit this baseline after release.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;

/* Identity and authorization: 6 tables */
IF OBJECT_ID(N'dbo.AppUsers', N'U') IS NULL
CREATE TABLE dbo.AppUsers (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_AppUsers PRIMARY KEY,
    UserName nvarchar(64) NOT NULL,
    DisplayName nvarchar(160) NOT NULL,
    Email nvarchar(320) NOT NULL,
    PasswordHash nvarchar(512) NOT NULL,
    IsActive bit NOT NULL CONSTRAINT DF_AppUsers_IsActive DEFAULT (1),
    LastLoginAtUtc datetime2(3) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_AppUsers_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_AppUsers_UserName UNIQUE (UserName),
    CONSTRAINT UQ_AppUsers_Email UNIQUE (Email)
);

IF OBJECT_ID(N'dbo.Roles', N'U') IS NULL
CREATE TABLE dbo.Roles (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Roles PRIMARY KEY,
    Code nvarchar(40) NOT NULL,
    Name nvarchar(100) NOT NULL,
    Description nvarchar(500) NULL,
    IsSystem bit NOT NULL CONSTRAINT DF_Roles_IsSystem DEFAULT (0),
    IsActive bit NOT NULL CONSTRAINT DF_Roles_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Roles_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Roles_Code UNIQUE (Code),
    CONSTRAINT UQ_Roles_Name UNIQUE (Name)
);

IF OBJECT_ID(N'dbo.Permissions', N'U') IS NULL
CREATE TABLE dbo.Permissions (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Permissions PRIMARY KEY,
    PermissionKey nvarchar(160) NOT NULL,
    Name nvarchar(160) NOT NULL,
    Category nvarchar(100) NOT NULL,
    Description nvarchar(500) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Permissions_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Permissions_Key UNIQUE (PermissionKey)
);

IF OBJECT_ID(N'dbo.UserRoles', N'U') IS NULL
CREATE TABLE dbo.UserRoles (
    UserId bigint NOT NULL,
    RoleId bigint NOT NULL,
    AssignedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_UserRoles_AssignedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_UserRoles PRIMARY KEY (UserId, RoleId),
    CONSTRAINT FK_UserRoles_User FOREIGN KEY (UserId) REFERENCES dbo.AppUsers(Id),
    CONSTRAINT FK_UserRoles_Role FOREIGN KEY (RoleId) REFERENCES dbo.Roles(Id)
);

IF OBJECT_ID(N'dbo.RolePermissions', N'U') IS NULL
CREATE TABLE dbo.RolePermissions (
    RoleId bigint NOT NULL,
    PermissionId bigint NOT NULL,
    CONSTRAINT PK_RolePermissions PRIMARY KEY (RoleId, PermissionId),
    CONSTRAINT FK_RolePermissions_Role FOREIGN KEY (RoleId) REFERENCES dbo.Roles(Id),
    CONSTRAINT FK_RolePermissions_Permission FOREIGN KEY (PermissionId) REFERENCES dbo.Permissions(Id)
);

IF OBJECT_ID(N'dbo.RefreshTokens', N'U') IS NULL
CREATE TABLE dbo.RefreshTokens (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_RefreshTokens PRIMARY KEY,
    UserId bigint NOT NULL,
    TokenHash varbinary(64) NOT NULL,
    ExpiresAtUtc datetime2(3) NOT NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_RefreshTokens_CreatedAt DEFAULT SYSUTCDATETIME(),
    RevokedAtUtc datetime2(3) NULL,
    ReplacedByTokenId bigint NULL,
    CreatedByIp nvarchar(64) NULL,
    CONSTRAINT FK_RefreshTokens_User FOREIGN KEY (UserId) REFERENCES dbo.AppUsers(Id),
    CONSTRAINT FK_RefreshTokens_ReplacedBy FOREIGN KEY (ReplacedByTokenId) REFERENCES dbo.RefreshTokens(Id),
    CONSTRAINT UQ_RefreshTokens_TokenHash UNIQUE (TokenHash)
);

/* Company configuration and generic application settings: 2 tables */
IF OBJECT_ID(N'dbo.CompanyProfiles', N'U') IS NULL
CREATE TABLE dbo.CompanyProfiles (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_CompanyProfiles PRIMARY KEY,
    IsSingleton tinyint NOT NULL CONSTRAINT DF_CompanyProfiles_IsSingleton DEFAULT (1),
    LegalName nvarchar(200) NOT NULL,
    BusinessName nvarchar(200) NULL,
    Gstin nvarchar(15) NULL,
    Phone nvarchar(32) NULL,
    Email nvarchar(320) NULL,
    Address nvarchar(1000) NULL,
    InvoicePrefix nvarchar(20) NOT NULL CONSTRAINT DF_CompanyProfiles_InvoicePrefix DEFAULT (N'INV'),
    ReceiptWidthMm smallint NOT NULL CONSTRAINT DF_CompanyProfiles_ReceiptWidth DEFAULT (80),
    CurrencyCode char(3) NOT NULL CONSTRAINT DF_CompanyProfiles_Currency DEFAULT ('INR'),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_CompanyProfiles_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_CompanyProfiles_Singleton UNIQUE (IsSingleton),
    CONSTRAINT CK_CompanyProfiles_Singleton CHECK (IsSingleton = 1),
    CONSTRAINT CK_CompanyProfiles_ReceiptWidth CHECK (ReceiptWidthMm BETWEEN 40 AND 120)
);

IF OBJECT_ID(N'dbo.AppSettings', N'U') IS NULL
CREATE TABLE dbo.AppSettings (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_AppSettings PRIMARY KEY,
    SettingKey nvarchar(160) NOT NULL,
    SettingValue nvarchar(max) NULL,
    Description nvarchar(1000) NULL,
    IsSecret bit NOT NULL CONSTRAINT DF_AppSettings_IsSecret DEFAULT (0),
    UpdatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_AppSettings_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_AppSettings_SettingKey UNIQUE (SettingKey)
);

/* Catalogue and parties: 9 tables */
IF OBJECT_ID(N'dbo.Categories', N'U') IS NULL
CREATE TABLE dbo.Categories (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Categories PRIMARY KEY,
    Code nvarchar(32) NOT NULL,
    Name nvarchar(100) NOT NULL,
    Description nvarchar(1000) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Categories_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Categories_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Categories_Code UNIQUE (Code)
);

IF OBJECT_ID(N'dbo.Subcategories', N'U') IS NULL
CREATE TABLE dbo.Subcategories (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Subcategories PRIMARY KEY,
    CategoryId bigint NOT NULL,
    Name nvarchar(100) NOT NULL,
    Description nvarchar(1000) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Subcategories_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Subcategories_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT FK_Subcategories_Category FOREIGN KEY (CategoryId) REFERENCES dbo.Categories(Id),
    CONSTRAINT UQ_Subcategories_Category_Name UNIQUE (CategoryId, Name)
);

IF OBJECT_ID(N'dbo.Brands', N'U') IS NULL
CREATE TABLE dbo.Brands (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Brands PRIMARY KEY,
    Name nvarchar(160) NOT NULL,
    CompanyName nvarchar(200) NULL,
    ContactNumber nvarchar(32) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Brands_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Brands_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Brands_Name UNIQUE (Name)
);

IF OBJECT_ID(N'dbo.Units', N'U') IS NULL
CREATE TABLE dbo.Units (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Units PRIMARY KEY,
    Name nvarchar(80) NOT NULL,
    Abbreviation nvarchar(8) NOT NULL,
    DecimalPlaces tinyint NOT NULL CONSTRAINT DF_Units_DecimalPlaces DEFAULT (0),
    IsActive bit NOT NULL CONSTRAINT DF_Units_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Units_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Units_Name UNIQUE (Name),
    CONSTRAINT UQ_Units_Abbreviation UNIQUE (Abbreviation),
    CONSTRAINT CK_Units_DecimalPlaces CHECK (DecimalPlaces BETWEEN 0 AND 4)
);

IF OBJECT_ID(N'dbo.TaxRates', N'U') IS NULL
CREATE TABLE dbo.TaxRates (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_TaxRates PRIMARY KEY,
    Name nvarchar(100) NOT NULL,
    HsnCode nvarchar(16) NOT NULL,
    Percentage decimal(5,2) NOT NULL,
    EffectiveFrom date NOT NULL,
    EffectiveTo date NULL,
    IsActive bit NOT NULL CONSTRAINT DF_TaxRates_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_TaxRates_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT CK_TaxRates_Percentage CHECK (Percentage BETWEEN 0 AND 100),
    CONSTRAINT CK_TaxRates_EffectiveDates CHECK (EffectiveTo IS NULL OR EffectiveTo >= EffectiveFrom)
);

IF OBJECT_ID(N'dbo.Suppliers', N'U') IS NULL
CREATE TABLE dbo.Suppliers (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Suppliers PRIMARY KEY,
    Code nvarchar(40) NOT NULL,
    Name nvarchar(200) NOT NULL,
    Phone nvarchar(32) NULL,
    Email nvarchar(320) NULL,
    Gstin nvarchar(15) NULL,
    Address nvarchar(1000) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Suppliers_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Suppliers_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Suppliers_Code UNIQUE (Code)
);

IF OBJECT_ID(N'dbo.Customers', N'U') IS NULL
CREATE TABLE dbo.Customers (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Customers PRIMARY KEY,
    Code nvarchar(40) NOT NULL,
    Name nvarchar(200) NOT NULL,
    Phone nvarchar(32) NULL,
    Email nvarchar(320) NULL,
    Gstin nvarchar(15) NULL,
    Address nvarchar(1000) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Customers_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Customers_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Customers_Code UNIQUE (Code)
);

IF OBJECT_ID(N'dbo.Products', N'U') IS NULL
CREATE TABLE dbo.Products (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
    ProductCode nvarchar(40) NOT NULL,
    Barcode nvarchar(100) NULL,
    ProductName nvarchar(200) NOT NULL,
    CategoryId bigint NOT NULL,
    SubcategoryId bigint NULL,
    BrandId bigint NULL,
    UnitId bigint NOT NULL,
    TaxRateId bigint NULL,
    HsnCode nvarchar(16) NULL,
    GstPercentage decimal(5,2) NOT NULL CONSTRAINT DF_Products_Gst DEFAULT (0),
    Mrp decimal(19,4) NOT NULL,
    PurchasePrice decimal(19,4) NOT NULL,
    SellingPrice decimal(19,4) NOT NULL,
    WholesalePrice decimal(19,4) NULL,
    OpeningStock decimal(19,4) NOT NULL CONSTRAINT DF_Products_OpeningStock DEFAULT (0),
    MinimumStock decimal(19,4) NOT NULL CONSTRAINT DF_Products_MinimumStock DEFAULT (0),
    MaximumStock decimal(19,4) NULL,
    Description nvarchar(2000) NULL,
    RackLocation nvarchar(100) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Products_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_Products_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT FK_Products_Category FOREIGN KEY (CategoryId) REFERENCES dbo.Categories(Id),
    CONSTRAINT FK_Products_Subcategory FOREIGN KEY (SubcategoryId) REFERENCES dbo.Subcategories(Id),
    CONSTRAINT FK_Products_Brand FOREIGN KEY (BrandId) REFERENCES dbo.Brands(Id),
    CONSTRAINT FK_Products_Unit FOREIGN KEY (UnitId) REFERENCES dbo.Units(Id),
    CONSTRAINT FK_Products_TaxRate FOREIGN KEY (TaxRateId) REFERENCES dbo.TaxRates(Id),
    CONSTRAINT UQ_Products_ProductCode UNIQUE (ProductCode),
    CONSTRAINT CK_Products_Gst CHECK (GstPercentage BETWEEN 0 AND 100),
    CONSTRAINT CK_Products_Prices CHECK (Mrp >= 0 AND PurchasePrice >= 0 AND SellingPrice >= 0 AND (WholesalePrice IS NULL OR WholesalePrice >= 0)),
    CONSTRAINT CK_Products_StockLimits CHECK (OpeningStock >= 0 AND MinimumStock >= 0 AND (MaximumStock IS NULL OR MaximumStock >= MinimumStock))
);

IF OBJECT_ID(N'dbo.ProductImages', N'U') IS NULL
CREATE TABLE dbo.ProductImages (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_ProductImages PRIMARY KEY,
    ProductId bigint NOT NULL,
    StorageKey nvarchar(500) NOT NULL,
    ContentType nvarchar(100) NOT NULL,
    FileName nvarchar(260) NOT NULL,
    FileSizeBytes bigint NOT NULL,
    IsPrimary bit NOT NULL CONSTRAINT DF_ProductImages_IsPrimary DEFAULT (0),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_ProductImages_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_ProductImages_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT CK_ProductImages_FileSize CHECK (FileSizeBytes > 0)
);

/* Stock ledger, location balances, and transfer documents: 5 tables */
IF OBJECT_ID(N'dbo.StockLocations', N'U') IS NULL
CREATE TABLE dbo.StockLocations (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_StockLocations PRIMARY KEY,
    Code nvarchar(40) NOT NULL,
    Name nvarchar(160) NOT NULL,
    Address nvarchar(1000) NULL,
    IsActive bit NOT NULL CONSTRAINT DF_StockLocations_IsActive DEFAULT (1),
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_StockLocations_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc datetime2(3) NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_StockLocations_Code UNIQUE (Code)
);

IF OBJECT_ID(N'dbo.StockBalances', N'U') IS NULL
CREATE TABLE dbo.StockBalances (
    ProductId bigint NOT NULL,
    StockLocationId bigint NOT NULL,
    Quantity decimal(19,4) NOT NULL CONSTRAINT DF_StockBalances_Quantity DEFAULT (0),
    UpdatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_StockBalances_UpdatedAt DEFAULT SYSUTCDATETIME(),
    RowVersion rowversion NOT NULL,
    CONSTRAINT PK_StockBalances PRIMARY KEY (ProductId, StockLocationId),
    CONSTRAINT FK_StockBalances_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT FK_StockBalances_Location FOREIGN KEY (StockLocationId) REFERENCES dbo.StockLocations(Id),
    CONSTRAINT CK_StockBalances_Quantity CHECK (Quantity >= 0)
);

IF OBJECT_ID(N'dbo.StockMovements', N'U') IS NULL
CREATE TABLE dbo.StockMovements (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_StockMovements PRIMARY KEY,
    ProductId bigint NOT NULL,
    StockLocationId bigint NOT NULL,
    MovementType varchar(24) NOT NULL,
    QuantityIn decimal(19,4) NOT NULL CONSTRAINT DF_StockMovements_QuantityIn DEFAULT (0),
    QuantityOut decimal(19,4) NOT NULL CONSTRAINT DF_StockMovements_QuantityOut DEFAULT (0),
    BalanceAfter decimal(19,4) NOT NULL,
    ReferenceType varchar(32) NULL,
    ReferenceId bigint NULL,
    ReferenceNumber nvarchar(80) NULL,
    Note nvarchar(1000) NULL,
    OccurredAtUtc datetime2(3) NOT NULL CONSTRAINT DF_StockMovements_OccurredAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    CONSTRAINT FK_StockMovements_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT FK_StockMovements_Location FOREIGN KEY (StockLocationId) REFERENCES dbo.StockLocations(Id),
    CONSTRAINT CK_StockMovements_Type CHECK (MovementType IN ('Opening','Purchase','Sale','Adjustment','TransferIn','TransferOut','SalesReturn','PurchaseReturn')),
    CONSTRAINT CK_StockMovements_Quantities CHECK (QuantityIn >= 0 AND QuantityOut >= 0 AND ((QuantityIn > 0 AND QuantityOut = 0) OR (QuantityOut > 0 AND QuantityIn = 0))),
    CONSTRAINT CK_StockMovements_Balance CHECK (BalanceAfter >= 0)
);

IF OBJECT_ID(N'dbo.StockTransfers', N'U') IS NULL
CREATE TABLE dbo.StockTransfers (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_StockTransfers PRIMARY KEY,
    TransferNumber nvarchar(40) NOT NULL,
    FromLocationId bigint NOT NULL,
    ToLocationId bigint NOT NULL,
    TransferDate datetime2(3) NOT NULL,
    Status varchar(16) NOT NULL CONSTRAINT DF_StockTransfers_Status DEFAULT ('Posted'),
    Note nvarchar(1000) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_StockTransfers_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    CONSTRAINT FK_StockTransfers_FromLocation FOREIGN KEY (FromLocationId) REFERENCES dbo.StockLocations(Id),
    CONSTRAINT FK_StockTransfers_ToLocation FOREIGN KEY (ToLocationId) REFERENCES dbo.StockLocations(Id),
    CONSTRAINT UQ_StockTransfers_Number UNIQUE (TransferNumber),
    CONSTRAINT CK_StockTransfers_DifferentLocations CHECK (FromLocationId <> ToLocationId),
    CONSTRAINT CK_StockTransfers_Status CHECK (Status IN ('Draft','Posted','Voided'))
);

IF OBJECT_ID(N'dbo.StockTransferLines', N'U') IS NULL
CREATE TABLE dbo.StockTransferLines (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_StockTransferLines PRIMARY KEY,
    StockTransferId bigint NOT NULL,
    LineNumber int NOT NULL,
    ProductId bigint NOT NULL,
    Quantity decimal(19,4) NOT NULL,
    CONSTRAINT FK_StockTransferLines_Transfer FOREIGN KEY (StockTransferId) REFERENCES dbo.StockTransfers(Id),
    CONSTRAINT FK_StockTransferLines_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT UQ_StockTransferLines_Number UNIQUE (StockTransferId, LineNumber),
    CONSTRAINT CK_StockTransferLines_Quantity CHECK (Quantity > 0)
);

/* Purchase/sales documents and returns: 8 tables */
IF OBJECT_ID(N'dbo.PurchaseInvoices', N'U') IS NULL
CREATE TABLE dbo.PurchaseInvoices (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_PurchaseInvoices PRIMARY KEY,
    InvoiceNumber nvarchar(40) NOT NULL,
    SupplierId bigint NOT NULL,
    SupplierInvoiceNumber nvarchar(80) NOT NULL,
    InvoiceDate date NOT NULL,
    Status varchar(16) NOT NULL CONSTRAINT DF_PurchaseInvoices_Status DEFAULT ('Posted'),
    Subtotal decimal(19,4) NOT NULL,
    DiscountAmount decimal(19,4) NOT NULL CONSTRAINT DF_PurchaseInvoices_Discount DEFAULT (0),
    TaxAmount decimal(19,4) NOT NULL CONSTRAINT DF_PurchaseInvoices_Tax DEFAULT (0),
    TotalAmount decimal(19,4) NOT NULL,
    Notes nvarchar(2000) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_PurchaseInvoices_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT FK_PurchaseInvoices_Supplier FOREIGN KEY (SupplierId) REFERENCES dbo.Suppliers(Id),
    CONSTRAINT UQ_PurchaseInvoices_Number UNIQUE (InvoiceNumber),
    CONSTRAINT UQ_PurchaseInvoices_SupplierDocument UNIQUE (SupplierId, SupplierInvoiceNumber),
    CONSTRAINT CK_PurchaseInvoices_Status CHECK (Status IN ('Draft','Posted','Voided')),
    CONSTRAINT CK_PurchaseInvoices_Amounts CHECK (Subtotal >= 0 AND DiscountAmount >= 0 AND TaxAmount >= 0 AND TotalAmount >= 0)
);

IF OBJECT_ID(N'dbo.PurchaseInvoiceLines', N'U') IS NULL
CREATE TABLE dbo.PurchaseInvoiceLines (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_PurchaseInvoiceLines PRIMARY KEY,
    PurchaseInvoiceId bigint NOT NULL,
    LineNumber int NOT NULL,
    ProductId bigint NOT NULL,
    ProductCodeSnapshot nvarchar(40) NOT NULL,
    ProductNameSnapshot nvarchar(200) NOT NULL,
    HsnCodeSnapshot nvarchar(16) NULL,
    Quantity decimal(19,4) NOT NULL,
    PurchaseRate decimal(19,4) NOT NULL,
    DiscountPercentage decimal(5,2) NOT NULL CONSTRAINT DF_PurchaseInvoiceLines_DiscountPct DEFAULT (0),
    DiscountAmount decimal(19,4) NOT NULL CONSTRAINT DF_PurchaseInvoiceLines_Discount DEFAULT (0),
    GstPercentage decimal(5,2) NOT NULL,
    TaxAmount decimal(19,4) NOT NULL,
    LineTotal decimal(19,4) NOT NULL,
    CONSTRAINT FK_PurchaseInvoiceLines_Invoice FOREIGN KEY (PurchaseInvoiceId) REFERENCES dbo.PurchaseInvoices(Id),
    CONSTRAINT FK_PurchaseInvoiceLines_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT UQ_PurchaseInvoiceLines_Number UNIQUE (PurchaseInvoiceId, LineNumber),
    CONSTRAINT CK_PurchaseInvoiceLines_Values CHECK (Quantity > 0 AND PurchaseRate >= 0 AND DiscountPercentage BETWEEN 0 AND 100 AND GstPercentage BETWEEN 0 AND 100 AND DiscountAmount >= 0 AND TaxAmount >= 0 AND LineTotal >= 0)
);

IF OBJECT_ID(N'dbo.SalesInvoices', N'U') IS NULL
CREATE TABLE dbo.SalesInvoices (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SalesInvoices PRIMARY KEY,
    InvoiceNumber nvarchar(40) NOT NULL,
    CustomerId bigint NULL,
    InvoiceDate date NOT NULL,
    Status varchar(16) NOT NULL CONSTRAINT DF_SalesInvoices_Status DEFAULT ('Posted'),
    Subtotal decimal(19,4) NOT NULL,
    DiscountAmount decimal(19,4) NOT NULL CONSTRAINT DF_SalesInvoices_Discount DEFAULT (0),
    TaxAmount decimal(19,4) NOT NULL CONSTRAINT DF_SalesInvoices_Tax DEFAULT (0),
    TotalAmount decimal(19,4) NOT NULL,
    Notes nvarchar(2000) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_SalesInvoices_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    RowVersion rowversion NOT NULL,
    CONSTRAINT FK_SalesInvoices_Customer FOREIGN KEY (CustomerId) REFERENCES dbo.Customers(Id),
    CONSTRAINT UQ_SalesInvoices_Number UNIQUE (InvoiceNumber),
    CONSTRAINT CK_SalesInvoices_Status CHECK (Status IN ('Draft','Posted','Voided')),
    CONSTRAINT CK_SalesInvoices_Amounts CHECK (Subtotal >= 0 AND DiscountAmount >= 0 AND TaxAmount >= 0 AND TotalAmount >= 0)
);

IF OBJECT_ID(N'dbo.SalesInvoiceLines', N'U') IS NULL
CREATE TABLE dbo.SalesInvoiceLines (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SalesInvoiceLines PRIMARY KEY,
    SalesInvoiceId bigint NOT NULL,
    LineNumber int NOT NULL,
    ProductId bigint NOT NULL,
    ProductCodeSnapshot nvarchar(40) NOT NULL,
    ProductNameSnapshot nvarchar(200) NOT NULL,
    HsnCodeSnapshot nvarchar(16) NULL,
    Quantity decimal(19,4) NOT NULL,
    SellingPrice decimal(19,4) NOT NULL,
    DiscountPercentage decimal(5,2) NOT NULL CONSTRAINT DF_SalesInvoiceLines_DiscountPct DEFAULT (0),
    DiscountAmount decimal(19,4) NOT NULL CONSTRAINT DF_SalesInvoiceLines_Discount DEFAULT (0),
    GstPercentage decimal(5,2) NOT NULL,
    TaxAmount decimal(19,4) NOT NULL,
    LineTotal decimal(19,4) NOT NULL,
    CONSTRAINT FK_SalesInvoiceLines_Invoice FOREIGN KEY (SalesInvoiceId) REFERENCES dbo.SalesInvoices(Id),
    CONSTRAINT FK_SalesInvoiceLines_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT UQ_SalesInvoiceLines_Number UNIQUE (SalesInvoiceId, LineNumber),
    CONSTRAINT CK_SalesInvoiceLines_Values CHECK (Quantity > 0 AND SellingPrice >= 0 AND DiscountPercentage BETWEEN 0 AND 100 AND GstPercentage BETWEEN 0 AND 100 AND DiscountAmount >= 0 AND TaxAmount >= 0 AND LineTotal >= 0)
);

IF OBJECT_ID(N'dbo.PurchaseReturns', N'U') IS NULL
CREATE TABLE dbo.PurchaseReturns (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_PurchaseReturns PRIMARY KEY,
    ReturnNumber nvarchar(40) NOT NULL,
    PurchaseInvoiceId bigint NOT NULL,
    ReturnDate date NOT NULL,
    Reason nvarchar(1000) NULL,
    TotalAmount decimal(19,4) NOT NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_PurchaseReturns_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    CONSTRAINT FK_PurchaseReturns_Invoice FOREIGN KEY (PurchaseInvoiceId) REFERENCES dbo.PurchaseInvoices(Id),
    CONSTRAINT UQ_PurchaseReturns_Number UNIQUE (ReturnNumber),
    CONSTRAINT CK_PurchaseReturns_Total CHECK (TotalAmount >= 0)
);

IF OBJECT_ID(N'dbo.PurchaseReturnLines', N'U') IS NULL
CREATE TABLE dbo.PurchaseReturnLines (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_PurchaseReturnLines PRIMARY KEY,
    PurchaseReturnId bigint NOT NULL,
    PurchaseInvoiceLineId bigint NULL,
    ProductId bigint NOT NULL,
    Quantity decimal(19,4) NOT NULL,
    UnitRate decimal(19,4) NOT NULL,
    TaxAmount decimal(19,4) NOT NULL CONSTRAINT DF_PurchaseReturnLines_Tax DEFAULT (0),
    LineTotal decimal(19,4) NOT NULL,
    Reason nvarchar(1000) NOT NULL,
    CONSTRAINT FK_PurchaseReturnLines_Return FOREIGN KEY (PurchaseReturnId) REFERENCES dbo.PurchaseReturns(Id),
    CONSTRAINT FK_PurchaseReturnLines_InvoiceLine FOREIGN KEY (PurchaseInvoiceLineId) REFERENCES dbo.PurchaseInvoiceLines(Id),
    CONSTRAINT FK_PurchaseReturnLines_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT CK_PurchaseReturnLines_Values CHECK (Quantity > 0 AND UnitRate >= 0 AND TaxAmount >= 0 AND LineTotal >= 0)
);

IF OBJECT_ID(N'dbo.SalesReturns', N'U') IS NULL
CREATE TABLE dbo.SalesReturns (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SalesReturns PRIMARY KEY,
    ReturnNumber nvarchar(40) NOT NULL,
    SalesInvoiceId bigint NOT NULL,
    ReturnDate date NOT NULL,
    Reason nvarchar(1000) NULL,
    TotalAmount decimal(19,4) NOT NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_SalesReturns_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    CONSTRAINT FK_SalesReturns_Invoice FOREIGN KEY (SalesInvoiceId) REFERENCES dbo.SalesInvoices(Id),
    CONSTRAINT UQ_SalesReturns_Number UNIQUE (ReturnNumber),
    CONSTRAINT CK_SalesReturns_Total CHECK (TotalAmount >= 0)
);

IF OBJECT_ID(N'dbo.SalesReturnLines', N'U') IS NULL
CREATE TABLE dbo.SalesReturnLines (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SalesReturnLines PRIMARY KEY,
    SalesReturnId bigint NOT NULL,
    SalesInvoiceLineId bigint NULL,
    ProductId bigint NOT NULL,
    Quantity decimal(19,4) NOT NULL,
    UnitRate decimal(19,4) NOT NULL,
    TaxAmount decimal(19,4) NOT NULL CONSTRAINT DF_SalesReturnLines_Tax DEFAULT (0),
    LineTotal decimal(19,4) NOT NULL,
    Reason nvarchar(1000) NOT NULL,
    CONSTRAINT FK_SalesReturnLines_Return FOREIGN KEY (SalesReturnId) REFERENCES dbo.SalesReturns(Id),
    CONSTRAINT FK_SalesReturnLines_InvoiceLine FOREIGN KEY (SalesInvoiceLineId) REFERENCES dbo.SalesInvoiceLines(Id),
    CONSTRAINT FK_SalesReturnLines_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products(Id),
    CONSTRAINT CK_SalesReturnLines_Values CHECK (Quantity > 0 AND UnitRate >= 0 AND TaxAmount >= 0 AND LineTotal >= 0)
);

/* Payments and invoice allocations: 4 tables */
IF OBJECT_ID(N'dbo.SupplierPayments', N'U') IS NULL
CREATE TABLE dbo.SupplierPayments (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SupplierPayments PRIMARY KEY,
    PaymentNumber nvarchar(40) NOT NULL,
    SupplierId bigint NOT NULL,
    Amount decimal(19,4) NOT NULL,
    PaymentMethod varchar(20) NOT NULL,
    PaidAtUtc datetime2(3) NOT NULL,
    ReferenceNumber nvarchar(100) NULL,
    Notes nvarchar(1000) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_SupplierPayments_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    CONSTRAINT FK_SupplierPayments_Supplier FOREIGN KEY (SupplierId) REFERENCES dbo.Suppliers(Id),
    CONSTRAINT UQ_SupplierPayments_Number UNIQUE (PaymentNumber),
    CONSTRAINT CK_SupplierPayments_Amount CHECK (Amount > 0),
    CONSTRAINT CK_SupplierPayments_Method CHECK (PaymentMethod IN ('Cash','UPI','Card','Bank Transfer','Credit'))
);

IF OBJECT_ID(N'dbo.SupplierPaymentAllocations', N'U') IS NULL
CREATE TABLE dbo.SupplierPaymentAllocations (
    SupplierPaymentId bigint NOT NULL,
    PurchaseInvoiceId bigint NOT NULL,
    Amount decimal(19,4) NOT NULL,
    CONSTRAINT PK_SupplierPaymentAllocations PRIMARY KEY (SupplierPaymentId, PurchaseInvoiceId),
    CONSTRAINT FK_SupplierPaymentAllocations_Payment FOREIGN KEY (SupplierPaymentId) REFERENCES dbo.SupplierPayments(Id),
    CONSTRAINT FK_SupplierPaymentAllocations_Invoice FOREIGN KEY (PurchaseInvoiceId) REFERENCES dbo.PurchaseInvoices(Id),
    CONSTRAINT CK_SupplierPaymentAllocations_Amount CHECK (Amount > 0)
);

IF OBJECT_ID(N'dbo.CustomerPayments', N'U') IS NULL
CREATE TABLE dbo.CustomerPayments (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_CustomerPayments PRIMARY KEY,
    PaymentNumber nvarchar(40) NOT NULL,
    CustomerId bigint NOT NULL,
    Amount decimal(19,4) NOT NULL,
    PaymentMethod varchar(20) NOT NULL,
    PaidAtUtc datetime2(3) NOT NULL,
    ReferenceNumber nvarchar(100) NULL,
    Notes nvarchar(1000) NULL,
    CreatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_CustomerPayments_CreatedAt DEFAULT SYSUTCDATETIME(),
    CreatedBy bigint NULL,
    CONSTRAINT FK_CustomerPayments_Customer FOREIGN KEY (CustomerId) REFERENCES dbo.Customers(Id),
    CONSTRAINT UQ_CustomerPayments_Number UNIQUE (PaymentNumber),
    CONSTRAINT CK_CustomerPayments_Amount CHECK (Amount > 0),
    CONSTRAINT CK_CustomerPayments_Method CHECK (PaymentMethod IN ('Cash','UPI','Card','Bank Transfer','Credit'))
);

IF OBJECT_ID(N'dbo.CustomerPaymentAllocations', N'U') IS NULL
CREATE TABLE dbo.CustomerPaymentAllocations (
    CustomerPaymentId bigint NOT NULL,
    SalesInvoiceId bigint NOT NULL,
    Amount decimal(19,4) NOT NULL,
    CONSTRAINT PK_CustomerPaymentAllocations PRIMARY KEY (CustomerPaymentId, SalesInvoiceId),
    CONSTRAINT FK_CustomerPaymentAllocations_Payment FOREIGN KEY (CustomerPaymentId) REFERENCES dbo.CustomerPayments(Id),
    CONSTRAINT FK_CustomerPaymentAllocations_Invoice FOREIGN KEY (SalesInvoiceId) REFERENCES dbo.SalesInvoices(Id),
    CONSTRAINT CK_CustomerPaymentAllocations_Amount CHECK (Amount > 0)
);

/* Operational tables: audit, reliable event delivery, numbering: 3 tables */
IF OBJECT_ID(N'dbo.AuditLogs', N'U') IS NULL
CREATE TABLE dbo.AuditLogs (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_AuditLogs PRIMARY KEY,
    UserId bigint NULL,
    Action nvarchar(100) NOT NULL,
    EntityType nvarchar(160) NOT NULL,
    EntityId nvarchar(80) NULL,
    OccurredAtUtc datetime2(3) NOT NULL CONSTRAINT DF_AuditLogs_OccurredAt DEFAULT SYSUTCDATETIME(),
    CorrelationId uniqueidentifier NULL,
    IpAddress nvarchar(64) NULL,
    ChangesJson nvarchar(max) NULL,
    CONSTRAINT FK_AuditLogs_User FOREIGN KEY (UserId) REFERENCES dbo.AppUsers(Id),
    CONSTRAINT CK_AuditLogs_ChangesJson CHECK (ChangesJson IS NULL OR ISJSON(ChangesJson) = 1)
);

IF OBJECT_ID(N'dbo.OutboxMessages', N'U') IS NULL
CREATE TABLE dbo.OutboxMessages (
    Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_OutboxMessages PRIMARY KEY,
    OccurredAtUtc datetime2(3) NOT NULL CONSTRAINT DF_OutboxMessages_OccurredAt DEFAULT SYSUTCDATETIME(),
    Type nvarchar(300) NOT NULL,
    PayloadJson nvarchar(max) NOT NULL,
    CorrelationId uniqueidentifier NULL,
    ProcessedAtUtc datetime2(3) NULL,
    AttemptCount int NOT NULL CONSTRAINT DF_OutboxMessages_Attempts DEFAULT (0),
    NextAttemptAtUtc datetime2(3) NULL,
    Error nvarchar(2000) NULL,
    CONSTRAINT CK_OutboxMessages_PayloadJson CHECK (ISJSON(PayloadJson) = 1),
    CONSTRAINT CK_OutboxMessages_Attempts CHECK (AttemptCount >= 0)
);

IF OBJECT_ID(N'dbo.InvoiceNumberSequences', N'U') IS NULL
CREATE TABLE dbo.InvoiceNumberSequences (
    DocumentType varchar(24) NOT NULL,
    FiscalYear nvarchar(9) NOT NULL,
    Prefix nvarchar(20) NOT NULL,
    NextNumber bigint NOT NULL,
    UpdatedAtUtc datetime2(3) NOT NULL CONSTRAINT DF_InvoiceNumberSequences_UpdatedAt DEFAULT SYSUTCDATETIME(),
    RowVersion rowversion NOT NULL,
    CONSTRAINT PK_InvoiceNumberSequences PRIMARY KEY (DocumentType, FiscalYear),
    CONSTRAINT CK_InvoiceNumberSequences_Type CHECK (DocumentType IN ('Sales','Purchase','SalesReturn','PurchaseReturn','CustomerPayment','SupplierPayment')),
    CONSTRAINT CK_InvoiceNumberSequences_NextNumber CHECK (NextNumber > 0)
);

/* Seed the permission catalogue (never create a default user or password). */
INSERT INTO dbo.Permissions (PermissionKey, Name, Category, Description)
SELECT seed.PermissionKey, seed.Name, seed.Category, seed.Description
FROM (VALUES
    (N'products.read',N'View products',N'Products',N'Read product catalogue'), (N'products.create',N'Create products',N'Products',N'Create products'), (N'products.update',N'Update products',N'Products',N'Update products'), (N'products.delete',N'Delete products',N'Products',N'Delete products'),
    (N'categories.read',N'View categories',N'Categories',N'Read categories'), (N'categories.create',N'Create categories',N'Categories',N'Create categories'), (N'categories.update',N'Update categories',N'Categories',N'Update categories'), (N'categories.delete',N'Delete categories',N'Categories',N'Delete categories'),
    (N'subcategories.read',N'View subcategories',N'Subcategories',N'Read subcategories'), (N'subcategories.create',N'Create subcategories',N'Subcategories',N'Create subcategories'), (N'subcategories.update',N'Update subcategories',N'Subcategories',N'Update subcategories'), (N'subcategories.delete',N'Delete subcategories',N'Subcategories',N'Delete subcategories'),
    (N'brands.read',N'View brands',N'Brands',N'Read brands'), (N'brands.create',N'Create brands',N'Brands',N'Create brands'), (N'brands.update',N'Update brands',N'Brands',N'Update brands'), (N'brands.delete',N'Delete brands',N'Brands',N'Delete brands'),
    (N'units.read',N'View units',N'Units',N'Read units'), (N'units.create',N'Create units',N'Units',N'Create units'), (N'units.update',N'Update units',N'Units',N'Update units'), (N'units.delete',N'Delete units',N'Units',N'Delete units'),
    (N'suppliers.read',N'View suppliers',N'Suppliers',N'Read suppliers'), (N'suppliers.create',N'Create suppliers',N'Suppliers',N'Create suppliers'), (N'suppliers.update',N'Update suppliers',N'Suppliers',N'Update suppliers'), (N'suppliers.delete',N'Delete suppliers',N'Suppliers',N'Delete suppliers'),
    (N'customers.read',N'View customers',N'Customers',N'Read customers'), (N'customers.create',N'Create customers',N'Customers',N'Create customers'), (N'customers.update',N'Update customers',N'Customers',N'Update customers'), (N'customers.delete',N'Delete customers',N'Customers',N'Delete customers'),
    (N'tax.read',N'View tax rates',N'Tax',N'Read GST/tax rates'), (N'tax.create',N'Create tax rates',N'Tax',N'Create GST/tax rates'), (N'tax.update',N'Update tax rates',N'Tax',N'Update GST/tax rates'), (N'tax.delete',N'Delete tax rates',N'Tax',N'Delete GST/tax rates'),
    (N'inventory.read',N'Read inventory',N'Inventory',N'Read stock and movements'), (N'inventory.adjust',N'Adjust inventory',N'Inventory',N'Post stock entries and adjustments'), (N'inventory.transfer',N'Transfer inventory',N'Inventory',N'Transfer stock between locations'),
    (N'purchases.read',N'Read purchases',N'Purchases',N'Read purchase invoices'), (N'purchases.create',N'Create purchases',N'Purchases',N'Post purchase invoices'), (N'purchases.update',N'Update purchases',N'Purchases',N'Update permitted purchase documents'), (N'purchases.return',N'Return purchases',N'Purchases',N'Create purchase returns'),
    (N'sales.read',N'Read sales',N'Sales',N'Read sales invoices'), (N'sales.create',N'Create sales',N'Sales',N'Post sales and POS invoices'), (N'sales.update',N'Update sales',N'Sales',N'Update permitted sales documents'), (N'sales.return',N'Return sales',N'Sales',N'Create sales returns'),
    (N'supplier-payments.create',N'Record supplier payments',N'Payments',N'Create supplier payments'), (N'customer-payments.create',N'Record customer payments',N'Payments',N'Create customer payments'),
    (N'reports.read',N'Read reports',N'Reports',N'Read dashboards and reports'),
    (N'users.read',N'Read users',N'Administration',N'Read users'), (N'users.create',N'Create users',N'Administration',N'Create users'), (N'users.update',N'Update users',N'Administration',N'Update users'), (N'users.delete',N'Delete users',N'Administration',N'Delete users'),
    (N'roles.read',N'Read roles',N'Administration',N'Read roles'), (N'roles.create',N'Create roles',N'Administration',N'Create roles'), (N'roles.update',N'Update roles',N'Administration',N'Update roles'), (N'roles.delete',N'Delete roles',N'Administration',N'Delete roles'),
    (N'permissions.read',N'Read permissions',N'Administration',N'Read permission catalogue'), (N'permissions.create',N'Create permissions',N'Administration',N'Create permissions'), (N'permissions.update',N'Update permissions',N'Administration',N'Update permissions'), (N'permissions.delete',N'Delete permissions',N'Administration',N'Delete permissions'),
    (N'settings.read',N'Read settings',N'Administration',N'Read application and company settings'), (N'settings.create',N'Create settings',N'Administration',N'Create application settings'), (N'settings.update',N'Update settings',N'Administration',N'Update application and company settings'), (N'settings.delete',N'Delete settings',N'Administration',N'Delete application settings'),
    (N'profile.read',N'Read own profile',N'Profile',N'Read current user profile'), (N'profile.update',N'Update own profile',N'Profile',N'Update current user profile')
) AS seed (PermissionKey, Name, Category, Description)
WHERE NOT EXISTS (SELECT 1 FROM dbo.Permissions AS existing WHERE existing.PermissionKey = seed.PermissionKey);

/* A starter stock location is required by stock lookup/entry workflows; rename as appropriate. */
IF NOT EXISTS (SELECT 1 FROM dbo.StockLocations WHERE Code = N'MAIN')
    INSERT INTO dbo.StockLocations (Code, Name) VALUES (N'MAIN', N'Main warehouse');

/* Add consistent actor columns and user foreign keys to all 37 application tables. */
DECLARE @AuditTable sysname;
DECLARE @AuditSql nvarchar(max);
DECLARE @CreatedByFk sysname;
DECLARE @ModifiedByFk sysname;
DECLARE AuditColumnsCursor CURSOR LOCAL FAST_FORWARD FOR
    SELECT TableName FROM (VALUES
        (N'AppUsers'), (N'Roles'), (N'Permissions'), (N'UserRoles'), (N'RolePermissions'), (N'RefreshTokens'),
        (N'CompanyProfiles'), (N'AppSettings'),
        (N'Categories'), (N'Subcategories'), (N'Brands'), (N'Units'), (N'TaxRates'), (N'Suppliers'), (N'Customers'), (N'Products'), (N'ProductImages'),
        (N'StockLocations'), (N'StockBalances'), (N'StockMovements'), (N'StockTransfers'), (N'StockTransferLines'),
        (N'PurchaseInvoices'), (N'PurchaseInvoiceLines'), (N'SalesInvoices'), (N'SalesInvoiceLines'),
        (N'PurchaseReturns'), (N'PurchaseReturnLines'), (N'SalesReturns'), (N'SalesReturnLines'),
        (N'SupplierPayments'), (N'SupplierPaymentAllocations'), (N'CustomerPayments'), (N'CustomerPaymentAllocations'),
        (N'AuditLogs'), (N'OutboxMessages'), (N'InvoiceNumberSequences')
    ) AS ApplicationTables(TableName);

OPEN AuditColumnsCursor;
FETCH NEXT FROM AuditColumnsCursor INTO @AuditTable;
WHILE @@FETCH_STATUS = 0
BEGIN
    SET @CreatedByFk = N'FK_' + @AuditTable + N'_CreatedBy';
    SET @ModifiedByFk = N'FK_' + @AuditTable + N'_ModifiedBy';
    SET @AuditSql = N'IF COL_LENGTH(N''dbo.' + @AuditTable + N''', N''CreatedBy'') IS NULL ALTER TABLE dbo.' + QUOTENAME(@AuditTable) + N' ADD CreatedBy bigint NULL;'
        + N' IF COL_LENGTH(N''dbo.' + @AuditTable + N''', N''ModifiedBy'') IS NULL ALTER TABLE dbo.' + QUOTENAME(@AuditTable) + N' ADD ModifiedBy bigint NULL;'
        + N' IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N''' + @CreatedByFk + N''') ALTER TABLE dbo.' + QUOTENAME(@AuditTable) + N' WITH CHECK ADD CONSTRAINT ' + QUOTENAME(@CreatedByFk) + N' FOREIGN KEY (CreatedBy) REFERENCES dbo.AppUsers(Id);'
        + N' IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N''' + @ModifiedByFk + N''') ALTER TABLE dbo.' + QUOTENAME(@AuditTable) + N' WITH CHECK ADD CONSTRAINT ' + QUOTENAME(@ModifiedByFk) + N' FOREIGN KEY (ModifiedBy) REFERENCES dbo.AppUsers(Id);';
    EXEC sys.sp_executesql @AuditSql;
    FETCH NEXT FROM AuditColumnsCursor INTO @AuditTable;
END;
CLOSE AuditColumnsCursor;
DEALLOCATE AuditColumnsCursor;

/* Supporting indexes for common list, report, stock, and worker queries */
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.RefreshTokens') AND name = N'IX_RefreshTokens_User_Expiry')
    CREATE INDEX IX_RefreshTokens_User_Expiry ON dbo.RefreshTokens(UserId, ExpiresAtUtc) INCLUDE (RevokedAtUtc);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.RolePermissions') AND name = N'IX_RolePermissions_Permission')
    CREATE INDEX IX_RolePermissions_Permission ON dbo.RolePermissions(PermissionId, RoleId);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.Products') AND name = N'IX_Products_Name')
    CREATE INDEX IX_Products_Name ON dbo.Products(ProductName, Id) INCLUDE (ProductCode, CategoryId, BrandId, IsActive);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.Products') AND name = N'UX_Products_Barcode')
    CREATE UNIQUE INDEX UX_Products_Barcode ON dbo.Products(Barcode) WHERE Barcode IS NOT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.Products') AND name = N'IX_Products_Category_Brand')
    CREATE INDEX IX_Products_Category_Brand ON dbo.Products(CategoryId, BrandId, IsActive);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.ProductImages') AND name = N'UX_ProductImages_Primary')
    CREATE UNIQUE INDEX UX_ProductImages_Primary ON dbo.ProductImages(ProductId) WHERE IsPrimary = 1;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.StockBalances') AND name = N'IX_StockBalances_Location_Product')
    CREATE INDEX IX_StockBalances_Location_Product ON dbo.StockBalances(StockLocationId, ProductId) INCLUDE (Quantity);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.StockMovements') AND name = N'IX_StockMovements_Product_Time')
    CREATE INDEX IX_StockMovements_Product_Time ON dbo.StockMovements(ProductId, OccurredAtUtc DESC) INCLUDE (StockLocationId, MovementType, QuantityIn, QuantityOut, BalanceAfter, ReferenceNumber);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.StockMovements') AND name = N'IX_StockMovements_Reference')
    CREATE INDEX IX_StockMovements_Reference ON dbo.StockMovements(ReferenceType, ReferenceId) WHERE ReferenceId IS NOT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.StockMovements') AND name = N'IX_StockMovements_Location_Time')
    CREATE INDEX IX_StockMovements_Location_Time ON dbo.StockMovements(StockLocationId, OccurredAtUtc DESC) INCLUDE (ProductId, MovementType, QuantityIn, QuantityOut, BalanceAfter);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.StockTransfers') AND name = N'IX_StockTransfers_Date_Status')
    CREATE INDEX IX_StockTransfers_Date_Status ON dbo.StockTransfers(TransferDate DESC, Status) INCLUDE (TransferNumber, FromLocationId, ToLocationId);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.PurchaseInvoices') AND name = N'IX_PurchaseInvoices_Date_Supplier')
    CREATE INDEX IX_PurchaseInvoices_Date_Supplier ON dbo.PurchaseInvoices(InvoiceDate DESC, SupplierId) INCLUDE (InvoiceNumber, Status, TotalAmount);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.SalesInvoices') AND name = N'IX_SalesInvoices_Date_Customer')
    CREATE INDEX IX_SalesInvoices_Date_Customer ON dbo.SalesInvoices(InvoiceDate DESC, CustomerId) INCLUDE (InvoiceNumber, Status, TotalAmount);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.SalesInvoiceLines') AND name = N'IX_SalesInvoiceLines_Product')
    CREATE INDEX IX_SalesInvoiceLines_Product ON dbo.SalesInvoiceLines(ProductId, SalesInvoiceId) INCLUDE (Quantity, LineTotal);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.PurchaseInvoiceLines') AND name = N'IX_PurchaseInvoiceLines_Product')
    CREATE INDEX IX_PurchaseInvoiceLines_Product ON dbo.PurchaseInvoiceLines(ProductId, PurchaseInvoiceId) INCLUDE (Quantity, LineTotal);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.SupplierPaymentAllocations') AND name = N'IX_SupplierPaymentAllocations_Invoice')
    CREATE INDEX IX_SupplierPaymentAllocations_Invoice ON dbo.SupplierPaymentAllocations(PurchaseInvoiceId) INCLUDE (SupplierPaymentId, Amount);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.CustomerPaymentAllocations') AND name = N'IX_CustomerPaymentAllocations_Invoice')
    CREATE INDEX IX_CustomerPaymentAllocations_Invoice ON dbo.CustomerPaymentAllocations(SalesInvoiceId) INCLUDE (CustomerPaymentId, Amount);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.AuditLogs') AND name = N'IX_AuditLogs_Entity_Time')
    CREATE INDEX IX_AuditLogs_Entity_Time ON dbo.AuditLogs(EntityType, EntityId, OccurredAtUtc DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.OutboxMessages') AND name = N'IX_OutboxMessages_Pending')
    CREATE INDEX IX_OutboxMessages_Pending ON dbo.OutboxMessages(NextAttemptAtUtc, OccurredAtUtc) WHERE ProcessedAtUtc IS NULL;

COMMIT TRANSACTION;
