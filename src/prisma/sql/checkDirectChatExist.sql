-- @param {String} $1:me
-- @param {String} $2:them
SELECT c.id
FROM
    "Participants" me
    JOIN "Participants" them ON me."chatId" = them."chatId"
    JOIN "Chat" c ON me."chatId" = c.id
WHERE
    me."userId" = $1
    AND them."userId" = $2
    AND c."isGroup" = FALSE
LIMIT 1;