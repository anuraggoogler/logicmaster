package handlers

import (
	"net/http"
	"strconv"
	"time"

	"everflown-logistics/database"
	"everflown-logistics/models"
	"github.com/gin-gonic/gin"
)

// Auth handlers
func GetCurrentUser(c *gin.Context) {
	// Mock user for compatibility with frontend
	user := models.User{
		ID:        "37607709",
		Email:     "john@everflown.com",
		FirstName: stringPtr("John"),
		LastName:  stringPtr("Doe"),
		Role:      "broker",
	}
	c.JSON(http.StatusOK, user)
}

// Dashboard handlers
func GetDashboardStats(c *gin.Context) {
	var stats models.DashboardStats
	
	database.DB.Model(&models.Order{}).Where("status IN ?", []string{"needs_truck", "dispatched", "in_transit"}).Count(&stats.ActiveOrders)
	database.DB.Model(&models.Order{}).Where("status = ?", "in_transit").Count(&stats.InTransit)
	database.DB.Model(&models.Invoice{}).Where("status IN ?", []string{"draft", "sent"}).Count(&stats.PendingInvoices)
	
	var revenue float64
	database.DB.Model(&models.Order{}).Select("COALESCE(SUM(customer_rate), 0)").Scan(&revenue)
	stats.Revenue = revenue
	
	database.DB.Model(&models.Lead{}).Count(&stats.TotalLeads)
	database.DB.Model(&models.Customer{}).Count(&stats.TotalCustomers)
	database.DB.Model(&models.Carrier{}).Count(&stats.TotalCarriers)
	database.DB.Model(&models.Order{}).Count(&stats.TotalOrders)

	c.JSON(http.StatusOK, stats)
}

// Lead handlers
func GetLeads(c *gin.Context) {
	var leads []models.Lead
	database.DB.Find(&leads)
	c.JSON(http.StatusOK, leads)
}

func CreateLead(c *gin.Context) {
	var lead models.Lead
	if err := c.ShouldBindJSON(&lead); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&lead).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, lead)
}

func UpdateLead(c *gin.Context) {
	id := c.Param("id")
	var lead models.Lead
	
	if err := database.DB.First(&lead, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Lead not found"})
		return
	}

	if err := c.ShouldBindJSON(&lead); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&lead)
	c.JSON(http.StatusOK, lead)
}

func DeleteLead(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Lead{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Lead deleted successfully"})
}

// Customer handlers
func GetCustomers(c *gin.Context) {
	var customers []models.Customer
	database.DB.Find(&customers)
	c.JSON(http.StatusOK, customers)
}

func CreateCustomer(c *gin.Context) {
	var customer models.Customer
	if err := c.ShouldBindJSON(&customer); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&customer).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, customer)
}

func UpdateCustomer(c *gin.Context) {
	id := c.Param("id")
	var customer models.Customer
	
	if err := database.DB.First(&customer, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Customer not found"})
		return
	}

	if err := c.ShouldBindJSON(&customer); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&customer)
	c.JSON(http.StatusOK, customer)
}

func DeleteCustomer(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Customer{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Customer deleted successfully"})
}

// Carrier handlers
func GetCarriers(c *gin.Context) {
	var carriers []models.Carrier
	database.DB.Find(&carriers)
	c.JSON(http.StatusOK, carriers)
}

func CreateCarrier(c *gin.Context) {
	var carrier models.Carrier
	if err := c.ShouldBindJSON(&carrier); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&carrier).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, carrier)
}

func UpdateCarrier(c *gin.Context) {
	id := c.Param("id")
	var carrier models.Carrier
	
	if err := database.DB.First(&carrier, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Carrier not found"})
		return
	}

	if err := c.ShouldBindJSON(&carrier); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&carrier)
	c.JSON(http.StatusOK, carrier)
}

func DeleteCarrier(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Carrier{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Carrier deleted successfully"})
}

// Order handlers
func GetOrders(c *gin.Context) {
	var orders []models.Order
	database.DB.Preload("Customer").Find(&orders)
	c.JSON(http.StatusOK, orders)
}

func CreateOrder(c *gin.Context) {
	var order models.Order
	if err := c.ShouldBindJSON(&order); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Generate order number if not provided
	if order.OrderNumber == "" {
		order.OrderNumber = "ORD-" + strconv.FormatInt(time.Now().Unix(), 10)
	}

	if err := database.DB.Create(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, order)
}

func UpdateOrder(c *gin.Context) {
	id := c.Param("id")
	var order models.Order
	
	if err := database.DB.First(&order, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	if err := c.ShouldBindJSON(&order); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&order)
	c.JSON(http.StatusOK, order)
}

func DeleteOrder(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Order{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Order deleted successfully"})
}

// Dispatch handlers
func GetDispatches(c *gin.Context) {
	var dispatches []models.Dispatch
	database.DB.Preload("Order").Preload("Carrier").Find(&dispatches)
	c.JSON(http.StatusOK, dispatches)
}

func CreateDispatch(c *gin.Context) {
	var dispatch models.Dispatch
	if err := c.ShouldBindJSON(&dispatch); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&dispatch).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, dispatch)
}

func UpdateDispatch(c *gin.Context) {
	id := c.Param("id")
	var dispatch models.Dispatch
	
	if err := database.DB.First(&dispatch, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Dispatch not found"})
		return
	}

	if err := c.ShouldBindJSON(&dispatch); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&dispatch)
	c.JSON(http.StatusOK, dispatch)
}

func DeleteDispatch(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Dispatch{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Dispatch deleted successfully"})
}

// Quote handlers
func GetQuotes(c *gin.Context) {
	var quotes []models.Quote
	database.DB.Preload("Lead").Preload("Customer").Find(&quotes)
	c.JSON(http.StatusOK, quotes)
}

func CreateQuote(c *gin.Context) {
	var quote models.Quote
	if err := c.ShouldBindJSON(&quote); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Generate quote number if not provided
	if quote.QuoteNumber == "" {
		quote.QuoteNumber = "QUO-" + strconv.FormatInt(time.Now().Unix(), 10)
	}

	if err := database.DB.Create(&quote).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, quote)
}

func UpdateQuote(c *gin.Context) {
	id := c.Param("id")
	var quote models.Quote
	
	if err := database.DB.First(&quote, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Quote not found"})
		return
	}

	if err := c.ShouldBindJSON(&quote); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&quote)
	c.JSON(http.StatusOK, quote)
}

func DeleteQuote(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Quote{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Quote deleted successfully"})
}

// Invoice handlers
func GetInvoices(c *gin.Context) {
	var invoices []models.Invoice
	database.DB.Preload("Customer").Preload("Carrier").Preload("Order").Find(&invoices)
	c.JSON(http.StatusOK, invoices)
}

func CreateInvoice(c *gin.Context) {
	var invoice models.Invoice
	if err := c.ShouldBindJSON(&invoice); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Generate invoice number if not provided
	if invoice.InvoiceNumber == "" {
		invoice.InvoiceNumber = "INV-" + strconv.FormatInt(time.Now().Unix(), 10)
	}

	if err := database.DB.Create(&invoice).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, invoice)
}

func UpdateInvoice(c *gin.Context) {
	id := c.Param("id")
	var invoice models.Invoice
	
	if err := database.DB.First(&invoice, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Invoice not found"})
		return
	}

	if err := c.ShouldBindJSON(&invoice); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&invoice)
	c.JSON(http.StatusOK, invoice)
}

func DeleteInvoice(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.Invoice{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Invoice deleted successfully"})
}

// Follow-up handlers
func GetFollowUps(c *gin.Context) {
	var followUps []models.FollowUp
	database.DB.Preload("Lead").Preload("Customer").Preload("Carrier").Preload("Order").Find(&followUps)
	c.JSON(http.StatusOK, followUps)
}

func GetUrgentFollowUps(c *gin.Context) {
	var followUps []models.FollowUp
	database.DB.Where("priority = ? AND completed = ?", "urgent", false).
		Preload("Lead").Preload("Customer").Preload("Carrier").Preload("Order").
		Find(&followUps)
	c.JSON(http.StatusOK, followUps)
}

func CreateFollowUp(c *gin.Context) {
	var followUp models.FollowUp
	if err := c.ShouldBindJSON(&followUp); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := database.DB.Create(&followUp).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, followUp)
}

func UpdateFollowUp(c *gin.Context) {
	id := c.Param("id")
	var followUp models.FollowUp
	
	if err := database.DB.First(&followUp, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Follow-up not found"})
		return
	}

	if err := c.ShouldBindJSON(&followUp); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	database.DB.Save(&followUp)
	c.JSON(http.StatusOK, followUp)
}

func DeleteFollowUp(c *gin.Context) {
	id := c.Param("id")
	if err := database.DB.Delete(&models.FollowUp{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Follow-up deleted successfully"})
}

// Helper function
func stringPtr(s string) *string {
	return &s
}