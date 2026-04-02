import { prisma, userRepo } from "@/lib/prisma"
import type { UserCreateInput } from "@/prisma/generated/models"
import { searchUserByName } from "@/prisma/generated/sql"
const defaultOmit = { passwordHash: true }

export const findUserById = async (id: string) => {
    const user = await userRepo.findUnique({ where: { id: id }, omit: { passwordHash: true } })
    return user
}

export const findUserByEmail = async (email: string) => {
    const user = await userRepo.findUnique({ where: { email: email } })
    return user
}

export const findUserByUserName = async (userName: string) => {
    const user = await userRepo.findUnique({ where: { name: userName } })
    return user
}

export type UserSearchResult = searchUserByName.Result

export const searchUsers = async (name: string, userId: string) => {
    const users = await prisma.$queryRawTyped(searchUserByName(name, userId))
    return users.length == 0 ? [] : users
}

export const checkUserExistById = async (id: string) => {
    const user = await userRepo.findUnique({
        select: { id: true, passwordHash: true },
        where: { id: id }
    })

    return user
}

export const checkUserExistByEmail = async (email: string) => {
    const user = await userRepo.findUnique({
        select: { id: true, email: true, passwordHash: true },
        where: { email: email }
    })

    return user
}

export const findAllUser = async () => {
    const users = await prisma.user.findMany({ omit: { ...defaultOmit } })
    return users
}

export const create = async (user: UserCreateInput) => {
    const newUser = await prisma.user.create({ data: user })
    return newUser
}