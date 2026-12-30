import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_enquiries_type" ADD VALUE 'merch' BEFORE 'commission';
  ALTER TYPE "public"."enum_enquiries_type" ADD VALUE 'met' BEFORE 'general';
  ALTER TABLE "products" ALTER COLUMN "kind" DROP DEFAULT;
  ALTER TABLE "_products_v" ALTER COLUMN "version_kind" DROP DEFAULT;
  ALTER TABLE "enquiries" ADD COLUMN "met_at" varchar;
  ALTER TABLE "products" ADD COLUMN "edition_closes" timestamp(3) with time zone;
  ALTER TABLE "products" ADD COLUMN "edition_archive" boolean DEFAULT true;
  ALTER TABLE "products" ADD COLUMN "original_release" timestamp(3) with time zone;
  ALTER TABLE "products" ADD COLUMN "original_closes" timestamp(3) with time zone;
  ALTER TABLE "products" ADD COLUMN "original_archive" boolean DEFAULT true;
  ALTER TABLE "products" ADD COLUMN "merch_type" varchar;
  ALTER TABLE "products" ADD COLUMN "merch_material" varchar;
  ALTER TABLE "products" ADD COLUMN "merch_release" timestamp(3) with time zone;
  ALTER TABLE "products" ADD COLUMN "merch_closes" timestamp(3) with time zone;
  ALTER TABLE "products" ADD COLUMN "merch_ship_note" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_edition_closes" timestamp(3) with time zone;
  ALTER TABLE "_products_v" ADD COLUMN "version_edition_archive" boolean DEFAULT true;
  ALTER TABLE "_products_v" ADD COLUMN "version_original_release" timestamp(3) with time zone;
  ALTER TABLE "_products_v" ADD COLUMN "version_original_closes" timestamp(3) with time zone;
  ALTER TABLE "_products_v" ADD COLUMN "version_original_archive" boolean DEFAULT true;
  ALTER TABLE "_products_v" ADD COLUMN "version_merch_type" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_merch_material" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_merch_release" timestamp(3) with time zone;
  ALTER TABLE "_products_v" ADD COLUMN "version_merch_closes" timestamp(3) with time zone;
  ALTER TABLE "_products_v" ADD COLUMN "version_merch_ship_note" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "enquiries" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "public"."enum_enquiries_type";
  CREATE TYPE "public"."enum_enquiries_type" AS ENUM('print', 'original', 'commission', 'general');
  ALTER TABLE "enquiries" ALTER COLUMN "type" SET DATA TYPE "public"."enum_enquiries_type" USING "type"::"public"."enum_enquiries_type";
  ALTER TABLE "products" ALTER COLUMN "kind" SET DEFAULT 'edition';
  ALTER TABLE "_products_v" ALTER COLUMN "version_kind" SET DEFAULT 'edition';
  ALTER TABLE "enquiries" DROP COLUMN "met_at";
  ALTER TABLE "products" DROP COLUMN "edition_closes";
  ALTER TABLE "products" DROP COLUMN "edition_archive";
  ALTER TABLE "products" DROP COLUMN "original_release";
  ALTER TABLE "products" DROP COLUMN "original_closes";
  ALTER TABLE "products" DROP COLUMN "original_archive";
  ALTER TABLE "products" DROP COLUMN "merch_type";
  ALTER TABLE "products" DROP COLUMN "merch_material";
  ALTER TABLE "products" DROP COLUMN "merch_release";
  ALTER TABLE "products" DROP COLUMN "merch_closes";
  ALTER TABLE "products" DROP COLUMN "merch_ship_note";
  ALTER TABLE "_products_v" DROP COLUMN "version_edition_closes";
  ALTER TABLE "_products_v" DROP COLUMN "version_edition_archive";
  ALTER TABLE "_products_v" DROP COLUMN "version_original_release";
  ALTER TABLE "_products_v" DROP COLUMN "version_original_closes";
  ALTER TABLE "_products_v" DROP COLUMN "version_original_archive";
  ALTER TABLE "_products_v" DROP COLUMN "version_merch_type";
  ALTER TABLE "_products_v" DROP COLUMN "version_merch_material";
  ALTER TABLE "_products_v" DROP COLUMN "version_merch_release";
  ALTER TABLE "_products_v" DROP COLUMN "version_merch_closes";
  ALTER TABLE "_products_v" DROP COLUMN "version_merch_ship_note";`)
}
