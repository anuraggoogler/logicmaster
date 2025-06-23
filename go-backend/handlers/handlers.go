package handlers

import (
        "fmt"
        "net/http"
        "strconv"
        "time"

        "everflown-logistics/database"
        "everflown-logistics/models"
        "everflown-logistics/services"
        "github.com/gin-gonic/gin"
)

// Auth handlers
func GetCurrentUser(c *gin.Context) {
        // Mock user for demonstration - in production this would validate JWT/session
        user := gin.H{
                "id":              "go-backend-user",
                "email":           "demo@everflown.com",
                "firstName":       "Go",
                "lastName":        "Backend",
                "profileImageUrl": "",
        }
        c.JSON(http.StatusOK, user)
}

// Dashboard handlers
func GetDashboardStats(c *gin.Context) {
        var activeOrders, inTransit, pendingQuotes, totalRevenue int64
        var avgDeliveryTime float64

        database.DB.Model(&models.Order{}).Where("status IN ?", []string{"dispatched", "in_transit", "needs_truck"}).Count(&activeOrders)
        database.DB.Model(&models.Order{}).Where("status = ?", "in_transit").Count(&inTransit)
        database.DB.Model(&models.Quote{}).Where("status = ?", "pending").Count(&pendingQuotes)
        database.DB.Model(&models.Invoice{}).Where("type = ? AND status = ?", "customer", "paid").Select("COALESCE(SUM(amount), 0)").Scan(&totalRevenue)

        // Calculate average delivery time (mock calculation)
        avgDeliveryTime = 3.2

        stats := gin.H{
                "activeOrders":      activeOrders,
                "inTransit":         inTransit,
                "pendingQuotes":     pendingQuotes,
                "totalRevenue":      totalRevenue,
                "avgDeliveryTime":   avgDeliveryTime,
                "recentOrders":      []string{},
                "urgentFollowUps":   []string{},
        }

        c.JSON(http.StatusOK, stats)
}

// Lead handlers
func GetLeads(c *gin.Context) {
        var leads []models.Lead
        result := database.DB.Find(&leads)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, leads)
}

func CreateLead(c *gin.Context) {
        var lead models.Lead
        if err := c.ShouldBindJSON(&lead); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        lead.CreatedAt = time.Now()
        lead.UpdatedAt = time.Now()

        result := database.DB.Create(&lead)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, lead)
}

func UpdateLead(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var lead models.Lead
        if err := database.DB.First(&lead, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Lead not found"})
                return
        }

        var updates models.Lead
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&lead).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, lead)
}

func DeleteLead(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Lead{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Lead deleted successfully"})
}

// Customer handlers
func GetCustomers(c *gin.Context) {
        var customers []models.Customer
        result := database.DB.Find(&customers)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, customers)
}

func CreateCustomer(c *gin.Context) {
        var customer models.Customer
        if err := c.ShouldBindJSON(&customer); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        customer.CreatedAt = time.Now()
        customer.UpdatedAt = time.Now()

        result := database.DB.Create(&customer)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, customer)
}

func UpdateCustomer(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var customer models.Customer
        if err := database.DB.First(&customer, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Customer not found"})
                return
        }

        var updates models.Customer
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&customer).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, customer)
}

func DeleteCustomer(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Customer{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Customer deleted successfully"})
}

// Carrier handlers
func GetCarriers(c *gin.Context) {
        var carriers []models.Carrier
        result := database.DB.Find(&carriers)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, carriers)
}

func CreateCarrier(c *gin.Context) {
        var carrier models.Carrier
        if err := c.ShouldBindJSON(&carrier); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        carrier.CreatedAt = time.Now()
        carrier.UpdatedAt = time.Now()

        result := database.DB.Create(&carrier)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, carrier)
}

func UpdateCarrier(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var carrier models.Carrier
        if err := database.DB.First(&carrier, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Carrier not found"})
                return
        }

        var updates models.Carrier
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&carrier).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, carrier)
}

func DeleteCarrier(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Carrier{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Carrier deleted successfully"})
}

// Order handlers
func GetOrders(c *gin.Context) {
        var orders []models.Order
        result := database.DB.Preload("Customer").Preload("Lead").Find(&orders)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, orders)
}

func CreateOrder(c *gin.Context) {
        var order models.Order
        if err := c.ShouldBindJSON(&order); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        order.CreatedAt = time.Now()
        order.UpdatedAt = time.Now()

        // If order is created from a quote, update quote status to 'accepted'
        if order.LeadID != nil {
                var quote models.Quote
                if err := database.DB.Where("lead_id = ?", *order.LeadID).First(&quote).Error; err == nil {
                        database.DB.Model(&quote).Update("status", "accepted")
                }
        }

        result := database.DB.Create(&order)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, order)
}

func UpdateOrder(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var order models.Order
        if err := database.DB.First(&order, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
                return
        }

        var updates models.Order
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&order).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, order)
}

func DeleteOrder(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Order{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Order deleted successfully"})
}

// Dispatch handlers
func GetDispatches(c *gin.Context) {
        var dispatches []models.Dispatch
        result := database.DB.Preload("Order").Preload("Carrier").Find(&dispatches)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, dispatches)
}

func CreateDispatch(c *gin.Context) {
        var dispatch models.Dispatch
        if err := c.ShouldBindJSON(&dispatch); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        dispatch.CreatedAt = time.Now()
        dispatch.UpdatedAt = time.Now()

        result := database.DB.Create(&dispatch)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, dispatch)
}

func UpdateDispatch(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var dispatch models.Dispatch
        if err := database.DB.First(&dispatch, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Dispatch not found"})
                return
        }

        var updates models.Dispatch
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        
        // Auto-generate customer invoice when dispatch is marked as delivered
        if updates.Status == "delivered" && dispatch.OrderID != nil {
                var order models.Order
                if err := database.DB.First(&order, *dispatch.OrderID).Error; err == nil {
                        invoice := models.Invoice{
                                InvoiceNumber: fmt.Sprintf("INV-C-%d", time.Now().Unix()),
                                Type:          "customer",
                                CustomerID:    order.CustomerID,
                                OrderID:       &order.ID,
                                DispatchID:    &dispatch.ID,
                                Amount:        fmt.Sprintf("%.2f", order.CustomerRate),
                                Status:        "sent",
                                DueDate:       time.Now().AddDate(0, 0, 30).Format("2006-01-02"),
                                Notes:         fmt.Sprintf("Invoice for completed order %s", order.OrderNumber),
                                CreatedAt:     time.Now(),
                                UpdatedAt:     time.Now(),
                        }
                        database.DB.Create(&invoice)
                }
        }
        
        result := database.DB.Model(&dispatch).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, dispatch)
}

func DeleteDispatch(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Dispatch{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Dispatch deleted successfully"})
}

// Rate Confirmation PDF handler
func GetDispatchRateConfirmation(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var dispatch models.Dispatch
        if err := database.DB.Preload("Order").Preload("Carrier").First(&dispatch, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Dispatch not found"})
                return
        }

        // Generate rate confirmation PDF content
        pdfContent := fmt.Sprintf(`
═══════════════════════════════════════════════════════════════════
                           EVERFLOWN LOGISTICS
                          RATE CONFIRMATION
═══════════════════════════════════════════════════════════════════

Dispatch ID: %d
Status: %s
Driver: %s
Truck: %s
Rate: $%s

Order Details:
- Order Number: %s
- Equipment Type: %s
- Origin: %s, %s
- Destination: %s, %s

Carrier Information:
- Company: %s
- MC Number: %s

───────────────────────────────────────────────────────────────────
Generated on: %s
───────────────────────────────────────────────────────────────────
        `, 
                dispatch.ID,
                dispatch.Status,
                getStringValue(dispatch.DriverName),
                getStringValue(dispatch.TruckNumber),
                dispatch.CarrierRate,
                getOrderNumber(&dispatch),
                getEquipmentType(&dispatch),
                getOriginCity(&dispatch), getOriginState(&dispatch),
                getDestinationCity(&dispatch), getDestinationState(&dispatch),
                getCarrierName(&dispatch),
                getCarrierMC(&dispatch),
                time.Now().Format("January 2, 2006 3:04 PM"),
        )

        c.Header("Content-Type", "application/octet-stream")
        c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=\"rate-confirmation-%d.pdf\"", dispatch.ID))
        c.String(http.StatusOK, pdfContent)
}

// Helper functions for safe string extraction
func getStringValue(s *string) string {
        if s == nil {
                return "TBD"
        }
        return *s
}

func getOrderNumber(dispatch *models.Dispatch) string {
        if dispatch.Order != nil {
                return dispatch.Order.OrderNumber
        }
        return "N/A"
}

func getEquipmentType(dispatch *models.Dispatch) string {
        if dispatch.Order != nil {
                return dispatch.Order.EquipmentType
        }
        return "N/A"
}

func getOriginCity(dispatch *models.Dispatch) string {
        if dispatch.Order != nil {
                return dispatch.Order.OriginCity
        }
        return "N/A"
}

func getOriginState(dispatch *models.Dispatch) string {
        if dispatch.Order != nil {
                return dispatch.Order.OriginState
        }
        return "N/A"
}

func getDestinationCity(dispatch *models.Dispatch) string {
        if dispatch.Order != nil {
                return dispatch.Order.DestinationCity
        }
        return "N/A"
}

func getDestinationState(dispatch *models.Dispatch) string {
        if dispatch.Order != nil {
                return dispatch.Order.DestinationState
        }
        return "N/A"
}

func getCarrierName(dispatch *models.Dispatch) string {
        if dispatch.Carrier != nil {
                return dispatch.Carrier.CompanyName
        }
        return "TBD"
}

func getCarrierMC(dispatch *models.Dispatch) string {
        if dispatch.Carrier != nil && dispatch.Carrier.McNumber != nil {
                return *dispatch.Carrier.McNumber
        }
        return "TBD"
}

// Quote handlers
func GetQuotes(c *gin.Context) {
        var quotes []models.Quote
        result := database.DB.Preload("Lead").Preload("Customer").Find(&quotes)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, quotes)
}

func CreateQuote(c *gin.Context) {
        var quote models.Quote
        if err := c.ShouldBindJSON(&quote); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        quote.CreatedAt = time.Now()
        quote.UpdatedAt = time.Now()

        result := database.DB.Create(&quote)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, quote)
}

func UpdateQuote(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var quote models.Quote
        if err := database.DB.First(&quote, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Quote not found"})
                return
        }

        var updates models.Quote
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&quote).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, quote)
}

func DeleteQuote(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Quote{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Quote deleted successfully"})
}

// Invoice handlers
func GetInvoices(c *gin.Context) {
        var invoices []models.Invoice
        result := database.DB.Preload("Customer").Preload("Carrier").Preload("Order").Find(&invoices)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, invoices)
}

func CreateInvoice(c *gin.Context) {
        var invoice models.Invoice
        if err := c.ShouldBindJSON(&invoice); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        invoice.CreatedAt = time.Now()
        invoice.UpdatedAt = time.Now()

        result := database.DB.Create(&invoice)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, invoice)
}

func UpdateInvoice(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var invoice models.Invoice
        if err := database.DB.First(&invoice, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Invoice not found"})
                return
        }

        var updates models.Invoice
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&invoice).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, invoice)
}

func DeleteInvoice(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.Invoice{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Invoice deleted successfully"})
}

// Follow-up handlers
func GetFollowUps(c *gin.Context) {
        var followUps []models.FollowUp
        result := database.DB.Preload("Customer").Preload("Lead").Preload("Carrier").Find(&followUps)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, followUps)
}

func GetUrgentFollowUps(c *gin.Context) {
        var followUps []models.FollowUp
        result := database.DB.Where("priority = ? AND completed = ?", "high", false).Find(&followUps)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }
        c.JSON(http.StatusOK, followUps)
}

func CreateFollowUp(c *gin.Context) {
        var followUp models.FollowUp
        if err := c.ShouldBindJSON(&followUp); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        followUp.CreatedAt = time.Now()
        followUp.UpdatedAt = time.Now()

        result := database.DB.Create(&followUp)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusCreated, followUp)
}

func UpdateFollowUp(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var followUp models.FollowUp
        if err := database.DB.First(&followUp, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Follow-up not found"})
                return
        }

        var updates models.FollowUp
        if err := c.ShouldBindJSON(&updates); err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
                return
        }

        updates.UpdatedAt = time.Now()
        result := database.DB.Model(&followUp).Updates(updates)
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, followUp)
}

func DeleteFollowUp(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        result := database.DB.Delete(&models.FollowUp{}, uint(id))
        if result.Error != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
                return
        }

        c.JSON(http.StatusOK, gin.H{"message": "Follow-up deleted successfully"})
}

// PDF Generation Handlers
func GenerateInvoicePDF(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var invoice models.Invoice
        if err := database.DB.Preload("Order").Preload("Customer").First(&invoice, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Invoice not found"})
                return
        }

        pdfService := services.NewPDFService()
        pdfBytes, err := pdfService.GenerateInvoicePDF(invoice, invoice.Order, invoice.Customer)
        if err != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate PDF"})
                return
        }

        c.Header("Content-Type", "application/pdf")
        c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=invoice_%s.pdf", invoice.InvoiceNumber))
        c.Data(http.StatusOK, "application/pdf", pdfBytes)
}

func GenerateQuotePDF(c *gin.Context) {
        id, err := strconv.ParseUint(c.Param("id"), 10, 32)
        if err != nil {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
                return
        }

        var quote models.Quote
        if err := database.DB.Preload("Lead").First(&quote, uint(id)).Error; err != nil {
                c.JSON(http.StatusNotFound, gin.H{"error": "Quote not found"})
                return
        }

        pdfService := services.NewPDFService()
        pdfBytes, err := pdfService.GenerateQuotePDF(quote, quote.Lead)
        if err != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate PDF"})
                return
        }

        c.Header("Content-Type", "application/pdf")
        c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=quote_%s.pdf", quote.QuoteNumber))
        c.Data(http.StatusOK, "application/pdf", pdfBytes)
}