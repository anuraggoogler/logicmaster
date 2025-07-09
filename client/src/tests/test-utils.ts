import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactElement } from 'react';

// Create a custom render function that includes providers
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  function AllTheProviders({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: AllTheProviders, ...options });
}

// Mock data generators
export const mockOrderData = {
  id: 1,
  orderNumber: 'ORD-001',
  customerName: 'Test Customer',
  status: 'pending',
  rate: 1500,
  pickupDate: '2025-01-10',
  deliveryDate: '2025-01-15',
  shipperCity: 'New York',
  shipperState: 'NY',
  consigneeCity: 'Los Angeles',
  consigneeState: 'CA',
  equipmentType: 'Dry Van',
  purchaseOrder: 'PO-123',
};

export const mockOrderStopData = {
  id: 1,
  orderId: 1,
  stopType: 'pickup',
  companyName: 'ABC Company',
  address: '123 Main St',
  city: 'New York',
  state: 'NY',
  zipCode: '10001',
  contactPerson: 'John Doe',
  contactPhone: '555-123-4567',
  scheduledDate: '2025-01-10T10:00:00Z',
  status: 'pending',
};

export const mockDropoffStopData = {
  id: 2,
  orderId: 1,
  stopType: 'dropoff',
  companyName: 'XYZ Company',
  address: '456 Oak Ave',
  city: 'Los Angeles',
  state: 'CA',
  zipCode: '90001',
  contactPerson: 'Jane Smith',
  contactPhone: '555-987-6543',
  scheduledDate: '2025-01-15T14:00:00Z',
  status: 'pending',
};

// Test helper functions
export const mockApiResponse = (data: any) => ({
  json: () => Promise.resolve(data),
  status: 200,
});

export const mockApiError = (message: string) => 
  Promise.reject(new Error(message));

// Wait for async operations to complete
export const waitForLoadingToFinish = async () => {
  await new Promise(resolve => setTimeout(resolve, 0));
};

// Form testing helpers
export const fillFormField = (element: HTMLInputElement, value: string) => {
  element.focus();
  element.setSelectionRange(0, element.value.length);
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.value = value;
};

export const getFormFieldValue = (element: HTMLInputElement): string => {
  return element.value;
};

// Route editing specific test helpers
export const expandRouteDetails = async (routeButton: HTMLElement) => {
  routeButton.click();
  await waitForLoadingToFinish();
};

export const startEditingStop = async (editButton: HTMLElement) => {
  editButton.click();
  await waitForLoadingToFinish();
};

export const saveStopChanges = async (saveButton: HTMLElement) => {
  saveButton.click();
  await waitForLoadingToFinish();
};

export const cancelStopEdit = async (cancelButton: HTMLElement) => {
  cancelButton.click();
  await waitForLoadingToFinish();
};

// Validation helpers
export const isFormFieldVisible = (placeholder: string, container: HTMLElement): boolean => {
  return container.querySelector(`input[placeholder="${placeholder}"]`) !== null;
};

export const isStopDataVisible = (companyName: string, container: HTMLElement): boolean => {
  return container.textContent?.includes(companyName) || false;
};

export * from '@testing-library/react';