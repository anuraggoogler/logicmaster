package handlers

import (
        "bytes"
        "fmt"
        "net/http"
        "strconv"
        "time"

        "everflown-logistics/database"
        "everflown-logistics/models"
        "github.com/gin-gonic/gin"
        "github.com/jung-kurt/gofpdf"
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

        // Check for related quotes before deletion
        var quoteCount int64
        database.DB.Model(&models.Quote{}).Where("lead_id = ?", uint(id)).Count(&quoteCount)
        if quoteCount > 0 {
                c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot delete lead: associated quotes exist"})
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
        if updates.Status == "delivered" && dispatch.OrderID > 0 {
                var order models.Order
                if err := database.DB.First(&order, dispatch.OrderID).Error; err == nil {
                        invoice := models.Invoice{
                                InvoiceNumber: fmt.Sprintf("INV-C-%d", time.Now().Unix()),
                                Type:          "customer",
                                CustomerID:    order.CustomerID,
                                OrderID:       &order.ID,
                                DispatchID:    &dispatch.ID,
                                Amount:        order.CustomerRate,
                                Status:        "sent",
                                DueDate:       time.Now().AddDate(0, 0, 30).Format("2006-01-02"),
                                Notes:         &[]string{fmt.Sprintf("Invoice for completed order %s", order.OrderNumber)}[0],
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
        if dispatch.Carrier != nil && dispatch.Carrier.MCNumber != nil {
                return *dispatch.Carrier.MCNumber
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

        // Generate professional PDF directly
        pdf := gofpdf.New("P", "mm", "A4", "")
        pdf.AddPage()

        // Header
        pdf.SetFont("Arial", "B", 16)
        pdf.Cell(0, 10, "EVERFLOWN LOGISTICS - INVOICE")
        pdf.Ln(15)

        // Invoice details
        pdf.SetFont("Arial", "", 12)
        pdf.Cell(0, 8, fmt.Sprintf("Invoice #: %s", invoice.InvoiceNumber))
        pdf.Ln(8)
        pdf.Cell(0, 8, fmt.Sprintf("Date: %s", invoice.CreatedAt.Format("January 2, 2006")))
        pdf.Ln(8)
        pdf.Cell(0, 8, fmt.Sprintf("Due Date: %s", invoice.DueDate))
        pdf.Ln(15)

        // Customer information
        if invoice.Customer != nil {
                pdf.SetFont("Arial", "B", 12)
                pdf.Cell(0, 8, "BILL TO:")
                pdf.Ln(8)
                pdf.SetFont("Arial", "", 10)
                pdf.Cell(0, 6, invoice.Customer.CompanyName)
                pdf.Ln(6)
                pdf.Cell(0, 6, invoice.Customer.ContactPerson)
                pdf.Ln(6)
                pdf.Cell(0, 6, invoice.Customer.Phone)
                pdf.Ln(6)
                pdf.Cell(0, 6, invoice.Customer.Email)
                pdf.Ln(15)
        }

        // Service details
        if invoice.Order != nil {
                pdf.SetFont("Arial", "B", 12)
                pdf.Cell(0, 8, "SERVICE DETAILS:")
                pdf.Ln(8)
                pdf.SetFont("Arial", "", 10)
                pdf.Cell(0, 6, fmt.Sprintf("Order #: %s", invoice.Order.OrderNumber))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Equipment: %s", invoice.Order.EquipmentType))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("From: %s, %s %s", invoice.Order.OriginCity, invoice.Order.OriginState, invoice.Order.OriginZipCode))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("To: %s, %s %s", invoice.Order.DestinationCity, invoice.Order.DestinationState, invoice.Order.DestinationZipCode))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Pickup Date: %s", invoice.Order.PickupDate))
                pdf.Ln(15)
        }

        // Amount
        pdf.SetFont("Arial", "B", 14)
        pdf.Cell(0, 10, fmt.Sprintf("AMOUNT DUE: $%.2f", invoice.Amount))
        pdf.Ln(15)

        // Notes
        if invoice.Notes != nil && *invoice.Notes != "" {
                pdf.SetFont("Arial", "B", 12)
                pdf.Cell(0, 8, "NOTES:")
                pdf.Ln(8)
                pdf.SetFont("Arial", "", 10)
                pdf.MultiCell(0, 6, *invoice.Notes, "", "", false)
                pdf.Ln(10)
        }

        // Footer
        pdf.SetFont("Arial", "I", 8)
        pdf.Cell(0, 6, "Payment Terms: Net 30 days")
        pdf.Ln(4)
        pdf.Cell(0, 6, "Thank you for your business!")

        var buf bytes.Buffer
        err = pdf.Output(&buf)
        if err != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate PDF"})
                return
        }

        c.Header("Content-Type", "application/pdf")
        c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=invoice_%s.pdf", invoice.InvoiceNumber))
        c.Data(http.StatusOK, "application/pdf", buf.Bytes())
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

        // Generate professional quote PDF directly
        pdf := gofpdf.New("P", "mm", "A4", "")
        pdf.AddPage()

        // Header
        pdf.SetFont("Arial", "B", 16)
        pdf.Cell(0, 10, "EVERFLOWN LOGISTICS - FREIGHT QUOTE")
        pdf.Ln(15)

        // Quote details
        pdf.SetFont("Arial", "", 12)
        pdf.Cell(0, 8, fmt.Sprintf("Quote #: %s", quote.QuoteNumber))
        pdf.Ln(8)
        pdf.Cell(0, 8, fmt.Sprintf("Date: %s", quote.CreatedAt.Format("January 2, 2006")))
        pdf.Ln(8)
        pdf.Cell(0, 8, fmt.Sprintf("Valid Until: %s", quote.ValidUntil))
        pdf.Ln(15)

        // Route information
        pdf.SetFont("Arial", "B", 12)
        pdf.Cell(0, 8, "ROUTE INFORMATION")
        pdf.Ln(8)
        pdf.SetFont("Arial", "", 10)
        pdf.Cell(0, 6, fmt.Sprintf("From: %s, %s", quote.OriginCity, quote.OriginState))
        pdf.Ln(6)
        pdf.Cell(0, 6, fmt.Sprintf("To: %s, %s", quote.DestinationCity, quote.DestinationState))
        pdf.Ln(6)
        pdf.Cell(0, 6, fmt.Sprintf("Equipment: %s", quote.EquipmentType))
        
        if quote.Weight != nil {
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Weight: %.0f lbs", *quote.Weight))
        }
        
        if quote.PickupDate != nil {
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Pickup Date: %s", *quote.PickupDate))
        }
        
        pdf.Ln(15)

        // Customer information
        if quote.Lead != nil {
                pdf.SetFont("Arial", "B", 12)
                pdf.Cell(0, 8, "CUSTOMER INFORMATION")
                pdf.Ln(8)
                pdf.SetFont("Arial", "", 10)
                pdf.Cell(0, 6, fmt.Sprintf("Company: %s", quote.Lead.CompanyName))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Contact: %s", quote.Lead.ContactPerson))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Phone: %s", quote.Lead.Phone))
                pdf.Ln(6)
                pdf.Cell(0, 6, fmt.Sprintf("Email: %s", quote.Lead.Email))
                pdf.Ln(15)
        }

        // Rate information
        pdf.SetFont("Arial", "B", 14)
        pdf.Cell(0, 10, fmt.Sprintf("QUOTED RATE: $%.2f", quote.QuotedRate))
        pdf.Ln(15)

        // Notes
        if quote.Notes != nil && *quote.Notes != "" {
                pdf.SetFont("Arial", "B", 12)
                pdf.Cell(0, 8, "NOTES:")
                pdf.Ln(8)
                pdf.SetFont("Arial", "", 10)
                pdf.MultiCell(0, 6, *quote.Notes, "", "", false)
                pdf.Ln(10)
        }

        // Footer
        pdf.SetFont("Arial", "I", 8)
        pdf.Cell(0, 6, "This quote is valid until the date specified above.")
        pdf.Ln(4)
        pdf.Cell(0, 6, "Contact us to book this shipment or for any questions.")

        var buf bytes.Buffer
        err = pdf.Output(&buf)
        if err != nil {
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate PDF"})
                return
        }

        c.Header("Content-Type", "application/pdf")
        c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=quote_%s.pdf", quote.QuoteNumber))
        c.Data(http.StatusOK, "application/pdf", buf.Bytes())
}