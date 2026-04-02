-- @param {String} $1:name
-- @param {String} $2:userId
SELECT id, name, profile
FROM "User" u
WHERE
    u.id != $2
    AND NOT EXISTS (
        SELECT 1
        FROM
            "Participants" me
            JOIN "Participants" them on me."chatId" = them."chatId"
            JOIN "Chat" c ON c.id = me."chatId"
        WHERE
            me."userId" = $2
            AND them."userId" = u.id
            AND c."isGroup" = FALSE
    )
    AND name ILIKE '%' || $1 || '%';