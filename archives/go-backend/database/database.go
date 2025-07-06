package database

import (
	"log"
	"os"
	"time"

	"everflown-logistics/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func Connect() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL environment variable is required")
	}

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})

	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Database connection established")
}

func Migrate() {
	err := DB.AutoMigrate(
		&models.User{},
		&models.Lead{},
		&models.Customer{},
		&models.Carrier{},
		&models.Order{},
		&models.Dispatch{},
		&models.Quote{},
		&models.Invoice{},
		&models.FollowUp{},
	)

	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}

	log.Println("Database migration completed")
}

func SeedData() {
	// Check if data already exists
	var leadCount int64
	DB.Model(&models.Lead{}).Count(&leadCount)
	
	if leadCount > 0 {
		log.Println("Sample data already exists, skipping seed")
		return
	}

	log.Println("Seeding sample data...")

	// Create sample leads
	leads := []models.Lead{
		{
			CompanyName:      "TechCorp Solutions",
			ContactPerson:    "Sarah Johnson",
			Email:            "sarah@techcorp.com",
			Phone:            "(555) 987-6543",
			OriginCity:       "Seattle",
			OriginState:      "WA",
			DestinationCity:  "Miami",
			DestinationState: "FL",
			PickupDate:       time.Date(2024, 1, 20, 0, 0, 0, 0, time.UTC),
			EquipmentType:    "Refrigerated",
			Notes:            "Temperature sensitive electronics",
			Status:           "quoted",
		},
		{
			CompanyName:      "Global Imports LLC",
			ContactPerson:    "Mike Chen",
			Email:            "mike@globalimports.com",
			Phone:            "(555) 456-7890",
			OriginCity:       "Houston",
			OriginState:      "TX",
			DestinationCity:  "Denver",
			DestinationState: "CO",
			PickupDate:       time.Date(2024, 1, 25, 0, 0, 0, 0, time.UTC),
			EquipmentType:    "Flatbed",
			Status:           "new",
		},
	}

	// Create sample customers
	customers := []models.Customer{
		{
			CompanyName:        "Retail Giant Inc",
			ContactPerson:      "Lisa Anderson",
			Email:              "lisa@retailgiant.com",
			Phone:              "(555) 111-2222",
			Address:            "123 Business Ave",
			City:               "Atlanta",
			State:              "GA",
			ZipCode:            "30309",
			BillingAddress:     "123 Business Ave",
			BillingCity:        "Atlanta",
			BillingState:       "GA",
			BillingZipCode:     "30309",
			CreditLimit:        50000.00,
			PaymentTerms:       "Net 30",
			SpecialInstructions: "Requires appointment for delivery",
			IsActive:           true,
		},
		{
			CompanyName:    "Midwest Distribution",
			ContactPerson:  "Tom Rodriguez",
			Email:          "tom@midwestdist.com",
			Phone:          "(555) 333-4444",
			Address:        "456 Industrial Blvd",
			City:           "Kansas City",
			State:          "MO",
			ZipCode:        "64111",
			BillingAddress: "456 Industrial Blvd",
			BillingCity:    "Kansas City",
			BillingState:   "MO",
			BillingZipCode: "64111",
			CreditLimit:    75000.00,
			PaymentTerms:   "Net 15",
			SpecialInstructions: "Dock hours: 8 AM - 4 PM",
			IsActive:       true,
		},
	}

	// Create sample carriers
	carriers := []models.Carrier{
		{
			CompanyName:       "Swift Logistics",
			ContactPerson:     "David Miller",
			Email:             "david@swiftlogistics.com",
			Phone:             "(555) 555-6666",
			Address:           "789 Transport Way",
			City:              "Dallas",
			State:             "TX",
			ZipCode:           "75201",
			MCNumber:          "MC-123456",
			DOTNumber:         "DOT-789012",
			InsuranceExpiry:   time.Date(2024, 12, 31, 0, 0, 0, 0, time.UTC),
			W9OnFile:          true,
			PerformanceRating: 4.8,
			PreferredLanes:    "TX-CA, TX-FL",
			EquipmentTypes:    "Dry Van, Refrigerated",
			Notes:             "Reliable carrier with excellent safety record",
			IsActive:          true,
		},
		{
			CompanyName:       "Mountain Express",
			ContactPerson:     "Carol White",
			Email:             "carol@mountainexpress.com",
			Phone:             "(555) 777-8888",
			Address:           "321 Highway Dr",
			City:              "Denver",
			State:             "CO",
			ZipCode:           "80202",
			MCNumber:          "MC-654321",
			DOTNumber:         "DOT-345678",
			InsuranceExpiry:   time.Date(2024, 11, 30, 0, 0, 0, 0, time.UTC),
			W9OnFile:          true,
			PerformanceRating: 4.5,
			PreferredLanes:    "CO-CA, CO-TX",
			EquipmentTypes:    "Flatbed, Step Deck",
			IsActive:          true,
		},
	}

	// Seed the data
	DB.Create(&leads)
	DB.Create(&customers)
	DB.Create(&carriers)

	// Create sample orders after getting IDs
	var firstCustomer models.Customer
	var firstLead models.Lead
	DB.First(&firstCustomer)
	DB.First(&firstLead)

	orders := []models.Order{
		{
			OrderNumber:         "ORD-GO-2024-001",
			CustomerID:          firstCustomer.ID,
			LeadID:              firstLead.ID,
			OriginCompany:       "Supplier Co",
			OriginAddress:       "100 Factory St",
			OriginCity:          "Los Angeles",
			OriginState:         "CA",
			OriginZipCode:       "90210",
			DestinationCompany:  "Retail Giant Inc",
			DestinationAddress:  "123 Business Ave",
			DestinationCity:     "Atlanta",
			DestinationState:    "GA",
			DestinationZipCode:  "30309",
			PickupDate:          time.Date(2024, 1, 15, 0, 0, 0, 0, time.UTC),
			DeliveryDate:        time.Date(2024, 1, 18, 0, 0, 0, 0, time.UTC),
			EquipmentType:       "Dry Van",
			Weight:              25000,
			Commodity:           "Electronics",
			CustomerRate:        2500.00,
			Status:              "dispatched",
			SpecialInstructions: "Handle with care - fragile items",
		},
	}

	DB.Create(&orders)

	log.Println("Sample data seeded successfully")
}