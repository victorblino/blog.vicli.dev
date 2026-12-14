create table "post" ("id" text not null primary key, "slug" text not null default '', "title" text not null default '', "tags" text not null default '[]', "coverSrc" text, "coverAlt" text not null default '', "html" text not null default '', "publishedSlug" text unique, "publishedTitle" text, "publishedTags" text, "publishedCoverSrc" text, "publishedCoverAlt" text, "publishedHtml" text, "publishedAt" text, "updatedAt" text, "editedAt" text not null, "version" integer not null default 1);

create index "post_publishedAt_idx" on "post" ("publishedAt");
