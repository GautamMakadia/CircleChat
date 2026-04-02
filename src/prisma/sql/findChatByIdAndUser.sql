-- @param {String} $1:userId
-- @param {String} $2:chatId

SELECT DISTINCT
    c.id,
    CASE
        WHEN c."isGroup" = FALSE THEN other."name"
        ELSE c.name
    END as name,
    CASE
        WHEN c."isGroup" = FALSE THEN other."profile"
        ELSE c.profile
    END as profile,
    c.description,
    c."isGroup",
    c."createdAt",
    c."updatedAt"
FROM
    "Chat" c
    JOIN "Participants" p on p."chatId" = c.id
    LEFT JOIN LATERAL (
        SELECT u.name, u.profile
        FROM "User" u
            JOIN "Participants" p2 on p2."userId" = u.id
        WHERE
            p2."chatId" = c.id
            AND p2."userId" <> $1
        LIMIT 1
    ) other ON c."isGroup" = FALSE
WHERE
    p."userId" = $1
    AND c.id = $2
LIMIT 1;