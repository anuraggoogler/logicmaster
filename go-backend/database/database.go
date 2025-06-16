package database

import (
	"fmt"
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
		log.Fatal("DATABASE_URL environment variable is not set")
	}

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})

	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	fmt.Println("Database connected successfully")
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

	fmt.Println("Database migrated successfully")
}

func SeedData() {
	// Check if data already exists
	var userCount int64
	DB.Model(&models.User{}).Count(&userCount)
	if userCount > 0 {
		fmt.Println("Sample data already exists, skipping seed")
		return
	}

	// Create sample users
	users := []models.User{
		{
			ID:        "37607709",
			Email:     "john@everflown.com",
			FirstName: stringPtr("John"),
			LastName:  stringPtr("Doe"),
			Role:      "broker",
		},
		{
			ID:        "37607710",
			Email:     "jane@everflown.com",
			FirstName: stringPtr("Jane"),
			LastName:  stringPtr("Smith"),
			Role:      "dispatcher",
		},
	}

	// Create sample leads
	leads := []models.Lead{
		{
			CompanyName:      "Acme Manufacturing",
			ContactPerson:    "Bob Wilson",
			Email:            "bob@acme.com",
			Phone:            "(555) 123-4567",
			OriginCity:       stringPtr("Los Angeles"),
			OriginState:      stringPtr("CA"),
			DestinationCity:  stringPtr("Chicago"),
			DestinationState: stringPtr("IL"),
			PickupDate:       stringPtr("2024-01-15"),
			EquipmentType:    stringPtr("Dry Van"),
			Notes:            stringPtr("Regular monthly shipment"),
			Status:           "contacted",
		},
		{
			CompanyName:      "TechCorp Solutions",
			ContactPerson:    "Sarah Johnson",
			Email:            "sarah@techcorp.com",
			Phone:            "(555) 987-6543",
			OriginCity:       stringPtr("Seattle"),
			OriginState:      stringPtr("WA"),
			DestinationCity:  stringPtr("Miami"),
			DestinationState: stringPtr("FL"),
			PickupDate:       stringPtr("2024-01-20"),
			EquipmentType:    stringPtr("Refrigerated"),
			Notes:            stringPtr("Temperature sensitive electronics"),
			Status:           "quoted",
		},
		{
			CompanyName:      "Global Imports LLC",
			ContactPerson:    "Mike Chen",
			Email:            "mike@globalimports.com",
			Phone:            "(555) 456-7890",
			OriginCity:       stringPtr("Houston"),
			OriginState:      stringPtr("TX"),
			DestinationCity:  stringPtr("Denver"),
			DestinationState: stringPtr("CO"),
			PickupDate:       stringPtr("2024-01-25"),
			EquipmentType:    stringPtr("Flatbed"),
			Status:           "new",
		},
	}

	// Create sample customers
	customers := []models.Customer{
		{
			CompanyName:         "Retail Giant Inc",
			ContactPerson:       "Lisa Anderson",
			Email:               "lisa@retailgiant.com",
			Phone:               "(555) 111-2222",
			Address:             stringPtr("123 Business Ave"),
			City:                stringPtr("Atlanta"),
			State:               stringPtr("GA"),
			ZipCode:             stringPtr("30309"),
			BillingAddress:      stringPtr("123 Business Ave"),
			BillingCity:         stringPtr("Atlanta"),
			BillingState:        stringPtr("GA"),
			BillingZipCode:      stringPtr("30309"),
			CreditLimit:         float64Ptr(50000.00),
			PaymentTerms:        "Net 30",
			SpecialInstructions: stringPtr("Requires appointment for delivery"),
			IsActive:            true,
		},
		{
			CompanyName:         "Midwest Distribution",
			ContactPerson:       "Tom Rodriguez",
			Email:               "tom@midwestdist.com",
			Phone:               "(555) 333-4444",
			Address:             stringPtr("456 Industrial Blvd"),
			City:                stringPtr("Kansas City"),
			State:               stringPtr("MO"),
			ZipCode:             stringPtr("64111"),
			CreditLimit:         float64Ptr(75000.00),
			PaymentTerms:        "Net 15",
			SpecialInstructions: stringPtr("Dock hours: 8 AM - 4 PM"),
			IsActive:            true,
		},
	}

	// Create sample carriers
	carriers := []models.Carrier{
		{
			CompanyName:       "Swift Logistics",
			ContactPerson:     "David Miller",
			Email:             "david@swiftlogistics.com",
			Phone:             "(555) 555-6666",
			Address:           stringPtr("789 Transport Way"),
			City:              stringPtr("Dallas"),
			State:             stringPtr("TX"),
			ZipCode:           stringPtr("75201"),
			MCNumber:          stringPtr("MC-123456"),
			DOTNumber:         stringPtr("DOT-789012"),
			InsuranceExpiry:   stringPtr("2024-12-31"),
			W9OnFile:          true,
			PerformanceRating: 4.8,
			PreferredLanes:    stringPtr("TX-CA, TX-FL"),
			EquipmentTypes:    stringPtr("Dry Van, Refrigerated"),
			Notes:             stringPtr("Reliable carrier with excellent safety record"),
			IsActive:          true,
		},
		{
			CompanyName:       "Mountain Express",
			ContactPerson:     "Carol White",
			Email:             "carol@mountainexpress.com",
			Phone:             "(555) 777-8888",
			Address:           stringPtr("321 Highway Dr"),
			City:              stringPtr("Denver"),
			State:             stringPtr("CO"),
			ZipCode:           stringPtr("80202"),
			MCNumber:          stringPtr("MC-654321"),
			DOTNumber:         stringPtr("DOT-345678"),
			InsuranceExpiry:   stringPtr("2024-11-30"),
			W9OnFile:          true,
			PerformanceRating: 4.5,
			PreferredLanes:    stringPtr("CO-CA, CO-TX"),
			EquipmentTypes:    stringPtr("Flatbed, Step Deck"),
			IsActive:          true,
		},
	}

	// Create sample orders
	orders := []models.Order{
		{
			OrderNumber:        "ORD-2024-001",
			CustomerID:         uintPtr(1),
			CustomerName:       stringPtr("Retail Giant Inc"),
			OriginCompany:      stringPtr("Supplier Co"),
			OriginAddress:      "100 Factory St",
			OriginCity:         "Los Angeles",
			OriginState:        "CA",
			OriginZipCode:      "90210",
			DestinationCompany: stringPtr("Retail Giant Inc"),
			DestinationAddress: "123 Business Ave",
			DestinationCity:    "Atlanta",
			DestinationState:   "GA",
			DestinationZipCode: "30309",
			PickupDate:         "2024-01-15",
			DeliveryDate:       stringPtr("2024-01-18"),
			EquipmentType:      "Dry Van",
			Weight:             float64Ptr(25000),
			Commodity:          stringPtr("Electronics"),
			CustomerRate:       2500.00,
			Status:             "dispatched",
			SpecialInstructions: stringPtr("Handle with care - fragile items"),
		},
		{
			OrderNumber:        "ORD-2024-002",
			CustomerID:         uintPtr(2),
			CustomerName:       stringPtr("Midwest Distribution"),
			OriginAddress:      "200 Warehouse Rd",
			OriginCity:         "Houston",
			OriginState:        "TX",
			OriginZipCode:      "77001",
			DestinationAddress: "456 Industrial Blvd",
			DestinationCity:    "Kansas City",
			DestinationState:   "MO",
			DestinationZipCode: "64111",
			PickupDate:         "2024-01-20",
			EquipmentType:      "Refrigerated",
			Weight:             float64Ptr(30000),
			Commodity:          stringPtr("Frozen Foods"),
			CustomerRate:       3200.00,
			Status:             "in_transit",
		},
		{
			OrderNumber:        "ORD-2024-003",
			OriginAddress:      "300 Port Ave",
			OriginCity:         "Long Beach",
			OriginState:        "CA",
			OriginZipCode:      "90802",
			DestinationAddress: "400 Distribution Center",
			DestinationCity:    "Phoenix",
			DestinationState:   "AZ",
			DestinationZipCode: "85001",
			PickupDate:         "2024-01-25",
			EquipmentType:      "Flatbed",
			Weight:             float64Ptr(40000),
			Commodity:          stringPtr("Steel Coils"),
			CustomerRate:       2800.00,
			Status:             "needs_truck",
		},
	}

	// Create sample dispatches
	dispatches := []models.Dispatch{
		{
			OrderID:                1,
			CarrierID:              1,
			CarrierRate:            2200.00,
			DriverName:             stringPtr("John Trucker"),
			DriverPhone:            stringPtr("(555) 999-0000"),
			TruckNumber:            stringPtr("TRK-001"),
			TrailerNumber:          stringPtr("TRL-001"),
			Status:                 "picked_up",
			RateConfirmationSent:   true,
			RateConfirmationSigned: true,
			EstimatedPickupTime:    stringPtr("2024-01-15T08:00:00Z"),
			ActualPickupTime:       stringPtr("2024-01-15T08:30:00Z"),
			EstimatedDeliveryTime:  stringPtr("2024-01-18T14:00:00Z"),
			Notes:                  stringPtr("On time pickup, driver very professional"),
		},
		{
			OrderID:                2,
			CarrierID:              1,
			CarrierRate:            2800.00,
			DriverName:             stringPtr("Mike Driver"),
			DriverPhone:            stringPtr("(555) 888-9999"),
			TruckNumber:            stringPtr("TRK-002"),
			TrailerNumber:          stringPtr("TRL-002"),
			Status:                 "in_transit",
			RateConfirmationSent:   true,
			RateConfirmationSigned: true,
			EstimatedPickupTime:    stringPtr("2024-01-20T10:00:00Z"),
			ActualPickupTime:       stringPtr("2024-01-20T09:45:00Z"),
			EstimatedDeliveryTime:  stringPtr("2024-01-22T16:00:00Z"),
		},
	}

	// Create sample quotes
	quotes := []models.Quote{
		{
			QuoteNumber:      "QUO-2024-001",
			LeadID:           uintPtr(1),
			OriginCity:       "Los Angeles",
			OriginState:      "CA",
			DestinationCity:  "Chicago",
			DestinationState: "IL",
			PickupDate:       stringPtr("2024-01-15"),
			EquipmentType:    "Dry Van",
			Weight:           float64Ptr(25000),
			Commodity:        stringPtr("General Freight"),
			QuotedRate:       2400.00,
			ValidUntil:       "2024-01-30",
			Status:           "pending",
			Notes:            stringPtr("Competitive rate for regular lane"),
		},
		{
			QuoteNumber:      "QUO-2024-002",
			LeadID:           uintPtr(2),
			OriginCity:       "Seattle",
			OriginState:      "WA",
			DestinationCity:  "Miami",
			DestinationState: "FL",
			PickupDate:       stringPtr("2024-01-20"),
			EquipmentType:    "Refrigerated",
			QuotedRate:       3500.00,
			ValidUntil:       "2024-02-01",
			Status:           "accepted",
		},
	}

	// Create sample invoices
	invoices := []models.Invoice{
		{
			InvoiceNumber: "INV-C-2024-001",
			Type:          "customer",
			CustomerID:    uintPtr(1),
			OrderID:       uintPtr(1),
			Amount:        2500.00,
			Status:        "sent",
			DueDate:       "2024-02-15",
			Notes:         stringPtr("Payment terms: Net 30"),
		},
		{
			InvoiceNumber: "INV-CR-2024-001",
			Type:          "carrier",
			CarrierID:     uintPtr(1),
			OrderID:       uintPtr(1),
			DispatchID:    uintPtr(1),
			Amount:        2200.00,
			Status:        "paid",
			DueDate:       "2024-01-25",
			PaidDate:      stringPtr("2024-01-23"),
		},
	}

	// Create sample follow-ups
	followUps := []models.FollowUp{
		{
			Title:       "Follow up on quote QUO-2024-001",
			Description: stringPtr("Check if customer is ready to book the shipment"),
			Type:        "call",
			LeadID:      uintPtr(1),
			DueDate:     time.Now().Add(24 * time.Hour),
			Priority:    "high",
			AssignedTo:  stringPtr("37607709"),
			Notes:       stringPtr("Customer showed interest, follow up needed"),
		},
		{
			Title:       "Carrier performance review",
			Description: stringPtr("Review performance metrics for Swift Logistics"),
			Type:        "task",
			CarrierID:   uintPtr(1),
			DueDate:     time.Now().Add(7 * 24 * time.Hour),
			Priority:    "medium",
			AssignedTo:  stringPtr("37607710"),
		},
		{
			Title:       "Invoice follow-up",
			Description: stringPtr("Payment overdue by 5 days"),
			Type:        "call",
			CustomerID:  uintPtr(2),
			DueDate:     time.Now().Add(1 * time.Hour),
			Priority:    "urgent",
			AssignedTo:  stringPtr("37607709"),
		},
	}

	// Insert all sample data
	if err := DB.Create(&users).Error; err != nil {
		log.Printf("Error seeding users: %v", err)
	}

	if err := DB.Create(&leads).Error; err != nil {
		log.Printf("Error seeding leads: %v", err)
	}

	if err := DB.Create(&customers).Error; err != nil {
		log.Printf("Error seeding customers: %v", err)
	}

	if err := DB.Create(&carriers).Error; err != nil {
		log.Printf("Error seeding carriers: %v", err)
	}

	if err := DB.Create(&orders).Error; err != nil {
		log.Printf("Error seeding orders: %v", err)
	}

	if err := DB.Create(&dispatches).Error; err != nil {
		log.Printf("Error seeding dispatches: %v", err)
	}

	if err := DB.Create(&quotes).Error; err != nil {
		log.Printf("Error seeding quotes: %v", err)
	}

	if err := DB.Create(&invoices).Error; err != nil {
		log.Printf("Error seeding invoices: %v", err)
	}

	if err := DB.Create(&followUps).Error; err != nil {
		log.Printf("Error seeding follow-ups: %v", err)
	}

	fmt.Println("Sample data seeded successfully")
}

// Helper functions
func stringPtr(s string) *string {
	return &s
}

func float64Ptr(f float64) *float64 {
	return &f
}

func uintPtr(u uint) *uint {
	return &u
}