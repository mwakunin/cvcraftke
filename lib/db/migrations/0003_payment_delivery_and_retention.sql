ALTER TABLE "payments" DROP CONSTRAINT "payments_user_id_user_id_fk";
--> statement-breakpoint
ALTER TABLE "payments" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ALTER COLUMN "checkout_request_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "fulfilled_at" timestamp;--> statement-breakpoint
-- Hand-written: payments that already succeeded were delivered by the old code.
-- Left null, the reconciliation sweep would deliver every one of them again.
UPDATE "payments" SET "fulfilled_at" = COALESCE("completed_at", "updated_at") WHERE "status" = 'success';--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "portfolio_analytics_portfolio_created_idx" ON "portfolio_analytics" USING btree ("portfolio_id","created_at");--> statement-breakpoint
CREATE INDEX "portfolio_user_id_idx" ON "portfolios" USING btree ("user_id");
