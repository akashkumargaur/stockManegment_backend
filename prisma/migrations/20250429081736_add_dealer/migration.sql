-- CreateTable
CREATE TABLE "Dealer" (
    "id" SERIAL NOT NULL,
    "dealerName" TEXT NOT NULL,
    "dealerCode" TEXT NOT NULL,
    "dealerGST" TEXT,
    "dendorAddress" TEXT,
    "accountnumber" TEXT,
    "bankname" TEXT,
    "ifsccode" TEXT,

    CONSTRAINT "Dealer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Dealer_dealerCode_key" ON "Dealer"("dealerCode");
