-- CreateTable
CREATE TABLE "Alert" (
    "sn" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataDate" DATETIME,
    "districtName" TEXT,
    "moveName" TEXT,
    "itemCode" TEXT,
    "issueGbn" TEXT
);

-- CreateTable
CREATE TABLE "IssueInfo" (
    "issueId" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sn" INTEGER NOT NULL,
    "issueDate" DATETIME,
    "issueTime" TEXT,
    "issueVal" TEXT,
    CONSTRAINT "IssueInfo_sn_fkey" FOREIGN KEY ("sn") REFERENCES "Alert" ("sn") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClearInfo" (
    "clearId" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sn" INTEGER NOT NULL,
    "clearDate" DATETIME,
    "clearTime" TEXT,
    "clearVal" TEXT,
    CONSTRAINT "ClearInfo_sn_fkey" FOREIGN KEY ("sn") REFERENCES "Alert" ("sn") ON DELETE CASCADE ON UPDATE CASCADE
);
