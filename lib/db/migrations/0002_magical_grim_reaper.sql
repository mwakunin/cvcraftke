CREATE TABLE "cv_unlocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"cv_id" uuid,
	"payment_id" uuid,
	"spent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "cv_unlocks_cv_id_unique" UNIQUE("cv_id")
);
--> statement-breakpoint
ALTER TABLE "cv_unlocks" ADD CONSTRAINT "cv_unlocks_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_unlocks" ADD CONSTRAINT "cv_unlocks_cv_id_cvs_id_fk" FOREIGN KEY ("cv_id") REFERENCES "public"."cvs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_unlocks" ADD CONSTRAINT "cv_unlocks_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cv_unlock_user_id_idx" ON "cv_unlocks" USING btree ("user_id");