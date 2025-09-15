import { db } from '../../utils/prisma.js';
import { ACTIONS } from './employeeActivity.constants.js';

// Core helper ---------------------------------------------------------------
export async function logEmployeeActivity({ userId, action, resource = null, metadata = null }) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { employee: { include: { role: true } } }
  });
  if (!user || !user.employee) return;

  await db.employeeActivity.create({
    data: {
      employeeId: user.employee.id,
      role:       user.employee.role.role,
      action,
      resource,
      metadata
    }
  });
}

// Convenience wrappers ------------------------------------------------------
export const ActivityLogger = {
  login:        (adminId)                => logEmployeeActivity({ userId: adminId, action: ACTIONS.LOGIN }),
  logout:       (adminId)                => logEmployeeActivity({ userId: adminId, action: ACTIONS.LOGOUT }),
  createItem:   (adminId, item)          => logEmployeeActivity({
                                             userId: adminId,
                                             action: ACTIONS.CREATE_ITEM,
                                             resource: 'Item',
                                             metadata: { itemId: item.id, name: item.name }
                                           }),
  updateItem:   (adminId, item)          => logEmployeeActivity({
                                             userId: adminId,
                                             action: ACTIONS.UPDATE_ITEM,
                                             resource: 'Item',
                                             metadata: { itemId: item.id }
                                           }),
  deleteItem: (userId, role, itemId) => logEmployeeActivity({
    userId, role, action: ACTIONS.DELETE_ITEM, resource: 'Item', metadata: { itemId }
  }),
  viewReport: (userId, role, reportType) => logEmployeeActivity({
    userId, role, action: ACTIONS.VIEW_REPORT, resource: 'Report', metadata: { reportType }
  }),

  createItem: (userId, role, itemId) => logEmployeeActivity({
    userId, role, action: ACTIONS.CREATE_ITEM, resource: 'Item', metadata: { itemId }
  }),

  addDiscount: (userId, role, discountId) => logEmployeeActivity({
    userId, role, action: ACTIONS.ADD_DISCOUNT, resource: 'Discount', metadata: { discountId }
  }),

  addTax: (userId, role, taxId) => logEmployeeActivity({
    userId, role, action: ACTIONS.ADD_TAX, resource: 'Tax', metadata: { taxId }
  }),

  addCharge: (userId, role, chargeId) => logEmployeeActivity({
    userId, role, action: ACTIONS.ADD_CHARGE, resource: 'Charge', metadata: { chargeId }
  }),

  createDrawer: (userId, role, drawerId) => logEmployeeActivity({
    userId, role, action: ACTIONS.CREATE_DRAWER, resource: 'CashDrawer', metadata: { drawerId }
  }),

  createTransaction: (userId, role, transactionId) => logEmployeeActivity({
    userId, role, action: ACTIONS.CREATE_TXN, resource: 'Transaction', metadata: { transactionId }
  }),

  createVariation: (userId, role, variationId) => logEmployeeActivity({
    userId, role, action: ACTIONS.CREATE_VARIATION, resource: 'Variation', metadata: { variationId }
  }),

  createCategory: (userId, role, categoryId) => logEmployeeActivity({
    userId, role, action: ACTIONS.CREATE_CATEGORY, resource: 'Category', metadata: { categoryId }
  }),

  editVariation: (userId, role, variationId) => logEmployeeActivity({
    userId, role, action: ACTIONS.EDIT_VARIATION, resource: 'Variation', metadata: { variationId }
  }),

  editCategory: (userId, role, categoryId) => logEmployeeActivity({
    userId, role, action: ACTIONS.EDIT_CATEGORY, resource: 'Category', metadata: { categoryId }
  }),

  createSale: (userId, role, saleId) => logEmployeeActivity({
    userId, role, action: ACTIONS.CREATE_SALE, resource: 'Sale', metadata: { saleId }
  }),
};
