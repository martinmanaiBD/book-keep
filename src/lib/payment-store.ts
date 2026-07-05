import {
  type PaymentRecord,
  type ValidPaymentInput,
  buildMonthlyStatus,
} from "@/lib/payments";
import {
  getDatabaseConfigError,
  getSql,
  isPostgresError,
} from "@/lib/db/server";

export type StoreResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

function normalizeDateValue(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  return String(value);
}

function normalizeTimestampValue(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    return value;
  }

  return String(value);
}

function mapPaymentRecord(row: PaymentRecord): PaymentRecord {
  return {
    ...row,
    payment_date: normalizeDateValue(row.payment_date),
    payment_month: normalizeDateValue(row.payment_month),
    paid_at: normalizeTimestampValue(row.paid_at),
    created_at: normalizeTimestampValue(row.created_at),
    amount: Number(row.amount),
  };
}

export async function recordPayment(
  input: ValidPaymentInput,
): Promise<StoreResult<PaymentRecord>> {
  const configError = getDatabaseConfigError();

  if (configError) {
    return {
      ok: false,
      message: `${configError} Add DATABASE_URL before submitting payments.`,
    };
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      INSERT INTO payments (payer_name, payment_date, payment_month, amount, remarks)
      VALUES (
        ${input.payerName},
        ${input.paymentDate},
        ${input.paymentMonth},
        ${input.amount},
        ${input.remarks}
      )
      RETURNING *
    `) as PaymentRecord[];

    const record = rows[0];

    if (!record) {
      return {
        ok: false,
        message: "Could not save the payment. No record was returned.",
      };
    }

    return { ok: true, data: mapPaymentRecord(record) };
  } catch (error) {
    if (isPostgresError(error) && error.code === "23505") {
      return {
        ok: false,
        message: `${input.payerName} is already marked as paid for this month.`,
      };
    }

    console.error("Failed to record payment", error);

    if (isPostgresError(error)) {
      return {
        ok: false,
        message: `Could not save the payment. Database error: ${error.code} - ${error.message}`,
      };
    }

    return {
      ok: false,
      message: "Could not save the payment. Database error.",
    };
  }
}

export async function getPaymentsForMonth(month: string): Promise<
  StoreResult<{
    records: PaymentRecord[];
    status: ReturnType<typeof buildMonthlyStatus>;
  }>
> {
  const configError = getDatabaseConfigError();

  if (configError) {
    return {
      ok: false,
      message: `${configError} Add DATABASE_URL to view monthly status.`,
    };
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT *
      FROM payments
      WHERE payment_month = ${month}
      ORDER BY paid_at ASC
    `) as PaymentRecord[];

    const records = rows.map(mapPaymentRecord);

    return {
      ok: true,
      data: {
        records,
        status: buildMonthlyStatus(records),
      },
    };
  } catch (error) {
    console.error("Failed to load payments", error);

    if (isPostgresError(error)) {
      return {
        ok: false,
        message: `Could not load payments for this month. Database error: ${error.code} - ${error.message}`,
      };
    }

    return {
      ok: false,
      message: "Could not load payments for this month. Database error.",
    };
  }
}
