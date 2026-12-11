-- @param {String} $1:name
-- @param {String} $2:userId
SELECT id, name, profile
FROM "User" u
WHERE
    u.id != $2
    AND u.name ILIKE '%' || $1 || '%';