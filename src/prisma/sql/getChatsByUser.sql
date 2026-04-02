-- @param {String} $1:userId
SELECT DISTINCT
    c.id,
    CASE
        WHEN c."isGroup" = FALSE THEN other.name
        ELSE c.name
    END as name,
    CASE
        WHEN c."isGroup" = FALSE THEN other.profile
        ELSE c.profile
    END as profile,
    c."isGroup",
    c."createdAt" as "createdAt",
    c."updatedAt" as "updatedAt"
FROM
    "Chat" c
    JOIN "Participants" p ON p."chatId" = c.id
    LEFT JOIN LATERAL (
        SELECT u.name, u.profile
        FROM "User" u
            JOIN "Participants" p2 ON p2."userId" = u.id
        WHERE
            p2."chatId" = c.id
            AND p2."userId" <> $1
        LIMIT 1
    ) other ON c."isGroup" = FALSE
WHERE
    p."userId" = $1
ORDER BY c."updatedAt" DESC;