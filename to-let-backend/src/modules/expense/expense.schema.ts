import { Type, type Static } from '@sinclair/typebox';

export const ExpenseCategoryEnum = Type.Union([
  Type.Literal('MAINTENANCE'),
  Type.Literal('UTILITY'),
  Type.Literal('TAX'),
  Type.Literal('INSURANCE'),
  Type.Literal('OTHER'),
]);

export const ExpenseSchema = Type.Object({
  id: Type.String(),
  buildingId: Type.String(),
  category: Type.String(),
  amount: Type.Number(),
  date: Type.String(),
  description: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String(),
});

export const CreateExpenseSchema = Type.Object({
  buildingId: Type.String(),
  category: Type.String(),
  amount: Type.Number({ minimum: 0 }),
  date: Type.Optional(Type.String()),
  description: Type.Optional(Type.String({ maxLength: 500 })),
});

export const UpdateExpenseSchema = Type.Partial(CreateExpenseSchema);
export type CreateExpenseBody = Static<typeof CreateExpenseSchema>;
export type UpdateExpenseBody = Static<typeof UpdateExpenseSchema>;
export type ExpenseResponse = Static<typeof ExpenseSchema>;

export const ExpenseIdParamSchema = Type.Object({ id: Type.String() });
export type ExpenseIdParam = Static<typeof ExpenseIdParamSchema>;

export const ExpenseQuerySchema = Type.Object({
  buildingId: Type.Optional(Type.String()),
  category: Type.Optional(Type.String()),
  startDate: Type.Optional(Type.String()),
  endDate: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type ExpenseQuery = Static<typeof ExpenseQuerySchema>;

export const PaginatedExpenseResponseSchema = Type.Object({
  items: Type.Array(ExpenseSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});

export const FinancialSummarySchema = Type.Object({
  totalRentCollected: Type.Number(),
  totalUtilitiesCollected: Type.Number(),
  totalExpenses: Type.Number(),
  netIncome: Type.Number(),
  outstandingRent: Type.Number(),
  outstandingUtilities: Type.Number(),
  expenseBreakdownByCategory: Type.Record(Type.String(), Type.Number()),
});
