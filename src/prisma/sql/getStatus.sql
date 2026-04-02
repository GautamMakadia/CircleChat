-- @param {String} $1:userId
SELECT DISTINCT
    s.id,
    s."userId",
    s.content,
    u.name,
    u.profile
FROM
    "Status" s
    JOIN "Participants" other ON other."userId" = s."userId"
    JOIN "Participants" me ON me."chatId" = other."chatId"
    JOIN "User" u ON u.id = s."userId"
WHERE
    me."userId" = $1
    AND s."userId" <> $1;