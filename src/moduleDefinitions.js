export const moduleDefinitions = {
  plates: {
    icon: 'plate',
    title: 'Automatic Number Plate Recognition',
    description: 'Enter a plate from an observation and check it against your garage. This workflow uses manual entry.',
    action: 'Check plate',
    fields: [['plate', 'Observed number plate', 'text', { maxLength: 32 }]],
  },
  rental: {
    icon: 'key',
    title: 'Car Rental and Booking',
    description: 'Reserve a vehicle and check availability for the selected dates.',
    action: 'Create booking',
    fields: [['renter', 'Renter name', 'text', { maxLength: 120 }], ['start', 'Pickup date', 'date'], ['end', 'Return date', 'date']],
  },
  emergency: {
    icon: 'bell',
    title: 'Vehicle Emergency Alerts',
    description: 'Log an incident in your account. This form does not contact emergency services.',
    action: 'Log incident',
    fields: [['location', 'Location', 'text', { maxLength: 200 }], ['incident', 'Incident details', 'text', { maxLength: 500 }]],
  },
  twin: {
    icon: 'cube',
    title: 'Vehicle Digital Twin',
    description: 'Use your vehicle’s saved odometer and expected annual distance to project future mileage.',
    action: 'Calculate projection',
    fields: [['annualDistance', 'Annual distance (km)', 'number', { min: 0, max: 1000000 }], ['months', 'Projection period (months)', 'number', { min: 1, max: 120 }]],
  },
  invoice: {
    icon: 'clipboard',
    title: 'Service Invoice Analyzer',
    description: 'Enter amounts from a service invoice to check its arithmetic.',
    action: 'Check invoice',
    fields: [
      ['reference', 'Invoice reference', 'text', { maxLength: 80 }],
      ...[['subtotal', 'Subtotal'], ['tax', 'Tax'], ['billed', 'Billed total']].map(([name, label]) =>
        [name, label + ' (₹)', 'number', { min: 0, max: 9999999999.99, step: '0.01' }]),
    ],
  },
}

export const additionalModules = Object.entries(moduleDefinitions).map(([key, value]) => [key, value.title])
