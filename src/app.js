import FastifyPkg from "fastify";
const { default: Fastify, FastifyRequest, FastifyReply } = FastifyPkg;
//import Fastify, { FastifyRequest, FastifyReply } from "fastify";
import fjwt from '@fastify/jwt';  // <-- fixed here
import fCookie from '@fastify/cookie';
import cors from "@fastify/cors";
import { userSchemas } from './modules/user/user.schema.js';
import { userRoutes } from './modules/user/user.route.js';
import { variationSchemas } from './modules/variation/variation.schema.js';
import variationRoutes from './modules/variation/variation.route.js';
import { categorySchemas } from './modules/category/category.schema.js';
import categoryRoutes from './modules/category/category.route.js';
import { discountSchemas } from './modules/discount/discount.schema.js';
import discountRoutes from './modules/discount/discount.route.js';
import { taxSchemas } from './modules/tax/tax.schema.js';
import taxRoutes from './modules/tax/tax.route.js';
import { chargeSchemas } from './modules/charge/charge.schema.js';
import chargeRoutes from './modules/charge/charge.route.js';
import { itemSchemas } from './modules/item/item.schema.js';
import itemRoutes from './modules/item/item.route.js';
import { customerSchemas } from './modules/customer/customer.schema.js';
import customerRoutes from './modules/customer/customer.route.js';
import { saleSchemas } from './modules/sale/sale.schema.js';
import saleRoutes from './modules/sale/sale.route.js';
import { saleItemSchemas } from './modules/saleItem/saleItem.schema.js';
import saleItemRoutes from './modules/saleItem/saleItem.route.js';
import { paymentSchemas } from './modules/payment/payment.schema.js';
import paymentRoutes from './modules/payment/payment.route.js';
import { cashDrawerSchemas } from './modules/cashDrawer/cashDrawer.schema.js';
import cashDrawerRoutes from './modules/cashDrawer/cashDrawer.route.js';
import { cashDrawerTransactionSchemas } from './modules/cashDrawerTransaction/cashDrawerTransaction.schema.js';
import cashDrawerTransactionRoutes from './modules/cashDrawerTransaction/cashDrawerTransaction.route.js';
import locationRoutes from './modules/location/location.route.js';
import { locationSchemas } from './modules/location/location.schema.js';
import { adminPaymentMethodSchemas } from './modules/adminPaymentMethod/adminPaymentMethod.schema.js';
import adminPaymentMethodRoutes from './modules/adminPaymentMethod/adminPaymentMethod.route.js';
import { employeeSchemas } from "./modules/employee/employee.schema.js";
import employeeRoutes from "./modules/employee/employee.route.js";
import { roleSchemas as employeeRoleSchemas } from "./modules/employeeRole/employeeRole.schema.js";
import roleRoutes from "./modules/employeeRole/employeeRole.route.js";
import employeeActivityRoutes from './modules/employeeActivity/employeeActivity.route.js';
import { vendorSchemas } from './modules/vendor/vendor.schema.js';
import vendorRoutes from './modules/vendor/vendor.route.js';
import { purchaseOrderSchemas } from './modules/purchaseOrder/purchaseOrder.schema.js';
import purchaseOrderRoutes from './modules/purchaseOrder/purchaseOrder.route.js';
import { purchaseOrderItemSchemas } from './modules/purchaseOrderItem/purchaseOrderItem.schema.js';
import purchaseOrderItemRoutes     from './modules/purchaseOrderItem/purchaseOrderItem.route.js';
import { transferOrderSchemas } from "./modules/transferOrder/transferOrder.schema.js";
import { transferOrderRoutes } from "./modules/transferOrder/transferOrder.route.js";
import transferOrderItemRoutes from "./modules/transferOrderItem/transferOrderItem.route.js";
import { transferOrderItemSchemas } from "./modules/transferOrderItem/transferOrderItem.schema.js";
import { grnOrderItemSchemas } from "./modules/grnOrderItem/grnOrderItem.schema.js";
import grnOrderItemRoutes from "./modules/grnOrderItem/grnOrderItem.route.js";
import wasteManagementOrderRoutes      from "./modules/wasteManagementOrder/wasteManagementOrder.route.js";
import { wasteManagementOrderSchemas } from "./modules/wasteManagementOrder/wasteManagementOrder.schema.js";
import wasteItemRoutes from "./modules/wasteItem/wasteItem.route.js";
import { wasteItemSchemas } from "./modules/wasteItem/wasteItem.schema.js";
import vendorReturnRoutes from "./modules/vendorReturn/vendorReturn.route.js";
import { vendorReturnSchemas } from "./modules/vendorReturn/vendorReturn.schema.js";
import inventoryHistoryRoutes from "./modules/inventoryHistory/inventoryHistory.route.js";
import { inventoryHistorySchemas } from "./modules/inventoryHistory/inventoryHistory.schema.js";
import { itemPriceChangeSchemas }   from "./modules/itemPriceChange/itemPriceChange.schema.js";
import itemPriceChangeRoutes        from "./modules/itemPriceChange/itemPriceChange.route.js";
import { inventorySchemas }  from "./modules/inventory/inventory.schema.js";
import  inventoryRoutes      from "./modules/inventory/inventory.route.js";
import { importSchemas } from "./modules/import/import.schema.js";
import {importRoutes} from "./modules/import/import.route.js";
import fastifyMultipart from "@fastify/multipart"; // <-- add this
import { receivePOSchemas, $ref as receivePORef } from './modules/receivePurchaseOrder/receivePurchaseOrder.schema.js';
import { receivePORoutes } from './modules/receivePurchaseOrder/receivePurchaseOrder.route.js';
import { grnSchemas, $ref as grnRef } from './modules/grnOrder/grnOrder.schema.js';
import { grnRoutes } from './modules/grnOrder/grnOrder.route.js';
import { receivePaymentSchemas, $ref as receivePaymentRef } from './modules/receivePurchaseOrderPayment/receivePurchaseOrderPayment.schema.js';
import { receivePaymentRoutes } from './modules/receivePurchaseOrderPayment/receivePurchaseOrderPayment.route.js';
import { adminProfileRoutes } from "./modules/adminProfile/adminProfile.route.js";
import { adminProfileSchemas } from "./modules/adminProfile/adminProfile.schema.js";
import { exportRoutes } from "./modules/export/export.route.js";
import { exportSchemas } from "./modules/export/export.schema.js";

const fastify = Fastify({ logger: true });

await fastify.register(fCookie, {
  secret: process.env.COOKIE_SECRET || 'some-secret-key',
  hook: 'preHandler',
});

await fastify.register(fjwt, {
  secret: process.env.JWT_SECRET || 'some-secret-key',
  cookie: {
    cookieName: 'access_token', // the cookie name used in login
    signed: false,              // already signed by cookie plugin
  },
});

await fastify.register(cors, {
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});


// await fastify.register(fjwt, {
//   secret: process.env.JWT_SECRET || 'some-secret-key'
// });

fastify.addHook('preHandler', (req, res, next) => {
  req.jwt = fastify.jwt; // make JWT methods available on request
  return next();
});


// ✅ Updated `authenticate` decorator
fastify.decorate('authenticate', async (request, reply) => {
  try {
    await request.jwtVerify(); // This handles both header and cookie
  } catch (err) {
    request.log.error(err);
    return reply.status(401).send({ message: 'Invalid or expired token' });
  }
});


// ✅ Admin-only decorator (no changes)
fastify.decorate('isAdmin', async (request, reply) => {
  if (!request.user || request.user.role !== "ADMIN") {
    return reply.status(403).send({ message: "Forbidden: Admins only" });
  }
});

fastify.register(fastifyMultipart, { attachFieldsToBody: true });



async function main() {
  try {
    // // Enable CORS (optional but recommended)
    // await fastify.register(cors, {
    //   origin: "*", // You can restrict this in production
    // });

    // Add Zod schemas
    for (const schema of userSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of variationSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of categorySchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of discountSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of taxSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of chargeSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of itemSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of customerSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of saleSchemas) fastify.addSchema(schema);

    for (const schema of saleItemSchemas) fastify.addSchema(schema);
    
    for (const schema of paymentSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of cashDrawerSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of cashDrawerTransactionSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of locationSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of adminPaymentMethodSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of employeeSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of employeeRoleSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of vendorSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of purchaseOrderSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of purchaseOrderItemSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of transferOrderSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of transferOrderItemSchemas) fastify.addSchema(schema);
    
    for (const schema of grnOrderItemSchemas) fastify.addSchema(schema);

    for (const schema of wasteManagementOrderSchemas) fastify.addSchema(schema);

    for (const schema of wasteItemSchemas) fastify.addSchema(schema);

    for (const schema of vendorReturnSchemas) fastify.addSchema(schema);

    for (const schema of inventoryHistorySchemas) fastify.addSchema(schema);

    for (const schema of itemPriceChangeSchemas) fastify.addSchema(schema);

    for (const schema of inventorySchemas) fastify.addSchema(schema);

    for (const schema of importSchemas) fastify.addSchema(schema);

    for (const schema of receivePOSchemas) {
      fastify.addSchema(schema);
    }
    
    for (const schema of grnSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of receivePaymentSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of adminProfileSchemas) {
      fastify.addSchema(schema);
    }

    for (const schema of exportSchemas) {
      fastify.addSchema(schema);
    }    
    
    // Register user-related routes with prefix
    fastify.register(userRoutes, { prefix: '/api/users' });
    fastify.register(variationRoutes, { prefix: '/api/variations' });
    fastify.register(categoryRoutes, { prefix: '/api/categories' });
    fastify.register(discountRoutes, { prefix: '/api/discounts' });
    fastify.register(taxRoutes, { prefix: '/api/taxes' });
    fastify.register(chargeRoutes, { prefix: '/api/charges' });
    fastify.register(itemRoutes, { prefix: '/api/items' });
    fastify.register(customerRoutes, { prefix: '/api/customers' });
    fastify.register(saleRoutes, { prefix: '/api/sales' });
    fastify.register(saleItemRoutes, { prefix: '/api/sale-items' });
    fastify.register(paymentRoutes, { prefix: '/api/payments' });
    fastify.register(cashDrawerRoutes, { prefix: '/api/cash-drawers' });
    fastify.register(cashDrawerTransactionRoutes, { prefix: '/api/cash-drawer-transactions' });
    fastify.register(locationRoutes, { prefix: '/api/locations' });
    fastify.register(adminPaymentMethodRoutes, { prefix: '/api/admin-payment-methods' });
    fastify.register(employeeRoutes, { prefix: "/api/employees" });   
    fastify.register(roleRoutes, { prefix: "/api/roles" });
    fastify.register(employeeActivityRoutes, { prefix: '/api' }); 
    fastify.register(vendorRoutes, { prefix: '/api/vendors' }); 
    fastify.register(purchaseOrderRoutes, { prefix: '/api/purchase-orders' });
    fastify.register(purchaseOrderItemRoutes, { prefix: '/api/purchase-order-items' });
    fastify.register(transferOrderRoutes, { prefix: "/api/transfer-orders" });
    fastify.register(transferOrderItemRoutes,{ prefix: "/api/transfer-order-items" });
    fastify.register(grnOrderItemRoutes, { prefix: "/api/grn-order-items" });
    fastify.register(wasteManagementOrderRoutes, { prefix: "/api/waste-orders" });
    fastify.register(wasteItemRoutes, { prefix: "/api/waste-items" });
    fastify.register(vendorReturnRoutes, { prefix: "/api/vendor-returns" });
    fastify.register(inventoryHistoryRoutes, { prefix: "/api/inventory-history" });
    fastify.register(itemPriceChangeRoutes, { prefix: "/api/item-price-changes" });
    fastify.register(inventoryRoutes, { prefix: "/api/inventory" });
    fastify.register(importRoutes, { prefix: "/api/imports" });
    fastify.register(receivePORoutes, { prefix: '/api/receive-po' });
    fastify.register(grnRoutes, { prefix: '/api/grn' });
    fastify.register(receivePaymentRoutes, { prefix: "/api/receive-payments" });
    fastify.register(adminProfileRoutes, { prefix: "/api/admin-profiles" });
    fastify.register(exportRoutes, { prefix: "/api/exports" });

    // Start the server
    const port = process.env.PORT || 3000;
    await fastify.listen({ port });

    console.log(`🚀 Server running on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main();
