import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create Roles
  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      permissions: {
        dashboard: true,
        products: true,
        inventory: true,
        customers: true,
        rentals: true,
        sales: true,
        suppliers: true,
        reports: true,
        settings: true,
        users: true,
      },
    },
  });

  const managerRole = await prisma.role.create({
    data: {
      name: "MANAGER",
      permissions: {
        dashboard: true,
        products: true,
        inventory: true,
        customers: true,
        rentals: true,
        sales: true,
        suppliers: true,
        reports: true,
        settings: false,
        users: false,
      },
    },
  });

  const cashierRole = await prisma.role.create({
    data: {
      name: "CASHIER",
      permissions: {
        dashboard: true,
        products: false,
        inventory: false,
        customers: true,
        rentals: false,
        sales: true,
        suppliers: false,
        reports: false,
        settings: false,
        users: false,
      },
    },
  });

  const salespersonRole = await prisma.role.create({
    data: {
      name: "SALESPERSON",
      permissions: {
        dashboard: true,
        products: true,
        inventory: false,
        customers: true,
        rentals: true,
        sales: true,
        suppliers: false,
        reports: false,
        settings: false,
        users: false,
      },
    },
  });

  console.log("✅ Roles created");

  // Create Admin User
  const admin = await prisma.user.create({
    data: {
      email: "admin@sparkscollections.com",
      name: "System Administrator",
      password: await bcrypt.hash("admin123", 10),
      phone: "+254700000000",
      roleId: adminRole.id,
    },
  });

  // Create Salesperson User
  await prisma.user.create({
    data: {
      email: "sales@sparkscollections.com",
      name: "Jane Mwangi",
      password: await bcrypt.hash("sales123", 10),
      phone: "+254700111222",
      roleId: salespersonRole.id,
    },
  });

  console.log("✅ Admin & Salesperson users created");

  // Create Categories
  await prisma.category.createMany({
    data: [
      { name: "Wedding Suits" },
      { name: "Official Suits" },
      { name: "Casual Wear" },
      { name: "Shirts" },
      { name: "Trousers" },
      { name: "Shoes" },
      { name: "Accessories" },
      { name: "Jackets" },
    ],
  });

  console.log("✅ Categories created");

  // Create a Supplier
  const supplier = await prisma.supplier.create({
    data: {
      name: "Nairobi Fashion Wholesalers",
      email: "orders@nairobifashion.co.ke",
      phone: "+254711222333",
      address: "Moi Avenue, Nairobi",
      city: "Nairobi",
      country: "Kenya",
    },
  });

  console.log("✅ Supplier created");

  // Fetch categories
  const weddingCat = await prisma.category.findUnique({
    where: { name: "Wedding Suits" },
  });
  const officialCat = await prisma.category.findUnique({
    where: { name: "Official Suits" },
  });
  const shirtCat = await prisma.category.findUnique({
    where: { name: "Shirts" },
  });
  const shoeCat = await prisma.category.findUnique({
    where: { name: "Shoes" },
  });
  const accessoryCat = await prisma.category.findUnique({
    where: { name: "Accessories" },
  });

  // Create Products
  if (weddingCat) {
    await prisma.product.create({
      data: {
        name: "Classic Black Wedding Tuxedo",
        description: "Premium 3-piece wedding tuxedo with satin lapels",
        sku: "WED-001",
        barcode: "1234567890123",
        price: 15000.0,
        costPrice: 8000.0,
        categoryId: weddingCat.id,
        supplierId: supplier.id,
        sizes: "46,48,50,52,54",
        colors: "Black,Navy",
        brand: "Sparks Premium",
        stockQty: 12,
        minStock: 3,
      },
    });
  }

  if (officialCat) {
    await prisma.product.create({
      data: {
        name: "Navy Blue Business Suit",
        description: "Professional two-piece suit for corporate events",
        sku: "OFF-001",
        barcode: "1234567890124",
        price: 12000.0,
        costPrice: 6000.0,
        categoryId: officialCat.id,
        supplierId: supplier.id,
        sizes: "46,48,50,52",
        colors: "Navy,Charcoal",
        brand: "Executive Line",
        stockQty: 8,
        minStock: 2,
      },
    });
  }

  if (shirtCat) {
    await prisma.product.create({
      data: {
        name: "White Formal Dress Shirt",
        description: "100% cotton formal shirt with French cuffs",
        sku: "SHT-001",
        barcode: "1234567890125",
        price: 3500.0,
        costPrice: 1500.0,
        categoryId: shirtCat.id,
        sizes: "S,M,L,XL,XXL",
        colors: "White,Light Blue",
        brand: "Sparks Classic",
        stockQty: 25,
        minStock: 5,
      },
    });
  }

  if (shoeCat) {
    await prisma.product.create({
      data: {
        name: "Black Leather Oxford Shoes",
        description: "Genuine leather formal shoes with leather sole",
        sku: "SHO-001",
        barcode: "1234567890126",
        price: 8500.0,
        costPrice: 4000.0,
        categoryId: shoeCat.id,
        sizes: "40,41,42,43,44,45",
        colors: "Black,Brown",
        brand: "Sparks Footwear",
        stockQty: 15,
        minStock: 4,
      },
    });
  }

  if (accessoryCat) {
    await prisma.product.create({
      data: {
        name: "Silk Neck Tie - Red",
        description: "Premium silk tie for formal occasions",
        sku: "ACC-001",
        barcode: "1234567890127",
        price: 1500.0,
        costPrice: 600.0,
        categoryId: accessoryCat.id,
        sizes: "One Size",
        colors: "Red,Burgundy,Navy",
        brand: "Sparks Accessories",
        stockQty: 30,
        minStock: 10,
      },
    });
  }

  console.log("✅ Products created");

  // Create Customers
  const customer1 = await prisma.customer.create({
    data: {
      name: "John Kamau",
      email: "john@example.com",
      phone: "+254712345678",
      address: "Kenyatta Avenue, Nairobi",
      city: "Nairobi",
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: "Sarah Wanjiku",
      email: "sarah@example.com",
      phone: "+254723456789",
      address: "Mombasa Road, Nairobi",
      city: "Nairobi",
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      name: "Michael Ochieng",
      phone: "+254734567890",
      address: "Ngong Road, Nairobi",
      city: "Nairobi",
    },
  });

  console.log("✅ Customers created");

  // Fetch products for sales/rentals
  const tuxedo = await prisma.product.findUnique({ where: { sku: "WED-001" } });
  const businessSuit = await prisma.product.findUnique({
    where: { sku: "OFF-001" },
  });
  const dressShirt = await prisma.product.findUnique({
    where: { sku: "SHT-001" },
  });

  // Create Sales
  if (admin && customer1 && tuxedo) {
    const sale1 = await prisma.sale.create({
      data: {
        invoiceNo: "INV-001",
        customerId: customer1.id,
        userId: admin.id,
        totalAmount: 15000.0,
        finalAmount: 15000.0,
        status: "COMPLETED",
        items: {
          create: {
            productId: tuxedo.id,
            quantity: 1,
            unitPrice: 15000.0,
            total: 15000.0,
          },
        },
      },
    });

    await prisma.payment.create({
      data: {
        saleId: sale1.id,
        amount: 15000.0,
        method: "CASH",
      },
    });
  }

  if (admin && customer2 && businessSuit && dressShirt) {
    const sale2 = await prisma.sale.create({
      data: {
        invoiceNo: "INV-002",
        customerId: customer2.id,
        userId: admin.id,
        totalAmount: 15500.0,
        discount: 500.0,
        finalAmount: 15000.0,
        status: "COMPLETED",
        items: {
          create: [
            {
              productId: businessSuit.id,
              quantity: 1,
              unitPrice: 12000.0,
              total: 12000.0,
            },
            {
              productId: dressShirt.id,
              quantity: 1,
              unitPrice: 3500.0,
              total: 3500.0,
            },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        saleId: sale2.id,
        amount: 15000.0,
        method: "M-PESA",
        referenceNo: "MPESA123456",
      },
    });
  }

  console.log("✅ Sales created");

  // Create Rentals
  if (admin && customer2 && businessSuit) {
    const rental1 = await prisma.rental.create({
      data: {
        invoiceNo: "REN-001",
        customerId: customer2.id,
        userId: admin.id,
        startDate: new Date("2026-07-25"),
        endDate: new Date("2026-07-28"),
        returnDate: null,
        deposit: 5000.0,
        totalAmount: 12000.0,
        status: "ACTIVE",
        items: {
          create: {
            productId: businessSuit.id,
            quantity: 1,
            unitPrice: 12000.0,
            total: 12000.0,
          },
        },
      },
    });

    await prisma.payment.create({
      data: {
        rentalId: rental1.id,
        amount: 5000.0,
        method: "CASH",
      },
    });
  }

  if (admin && customer3 && tuxedo) {
    const rental2 = await prisma.rental.create({
      data: {
        invoiceNo: "REN-002",
        customerId: customer3.id,
        userId: admin.id,
        startDate: new Date("2026-07-20"),
        endDate: new Date("2026-07-23"),
        returnDate: new Date("2026-07-23"),
        deposit: 5000.0,
        totalAmount: 15000.0,
        status: "RETURNED",
        items: {
          create: {
            productId: tuxedo.id,
            quantity: 1,
            unitPrice: 15000.0,
            total: 15000.0,
          },
        },
      },
    });

    await prisma.payment.create({
      data: {
        rentalId: rental2.id,
        amount: 5000.0,
        method: "M-PESA",
        referenceNo: "MPESA789012",
      },
    });
  }

  console.log("✅ Rentals created");

  // Create an Expense
  await prisma.expense.create({
    data: {
      description: "Monthly Shop Rent",
      amount: 45000.0,
      category: "RENT",
    },
  });

  console.log("✅ Expenses created");

  // ─────────────────────────────────────────────
  // SEED DEFAULT SETTINGS
  // ─────────────────────────────────────────────
  const defaultSettings = [
    { key: "storeName", value: "Sparks Collections" },
    {
      key: "storeTagline",
      value: "Smart Clothing Store & Wedding Suit Rental",
    },
    { key: "storeAddress", value: "Nairobi, Kenya" },
    { key: "storePhone", value: "+254 700 000000" },
    { key: "storeEmail", value: "info@sparkscollections.com" },
    { key: "taxRate", value: "0" },
    { key: "currency", value: "KES" },
    { key: "receiptFooter", value: "Thank you for shopping with us!" },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("✅ Default settings created");

  console.log("🎉 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
