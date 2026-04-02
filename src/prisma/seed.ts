import { encodePassword, generateSha256 } from "@/lib/auth";
import { saveMediaFile } from "@/lib/file";
import { prisma } from "@/lib/prisma";
import { readFile } from "fs/promises";
import path from "path";

async function main() {
    console.log(`Start seeding ...`);

    console.log("creating users....")

    const filePath = "/home/botmg3002/Pictures/souvik.avif"
    const data = await readFile(filePath)
    const file = new File([data], path.basename(filePath))

    const profile = await saveMediaFile(file)

    const gautam = await prisma.user.create({
        data: {
            email: "gautam@gmail.com",
            name: "Botmg3002",
            profile,
            passwordHash: await encodePassword("BoTMG@3002"),
            publicKey: generateSha256("Botmg3002_" + "gautam@gmail.com"),
        }
    })

    // const users = await prisma.user.createManyAndReturn({
    //     data: [{
    //         email: "gautam@gmail.com",
    //         name: "Botmg3002",
    //         passwordHash: await encodePassword("BoTMG@3002"),
    //         publicKey: "abcd",
    //     }, {
    //         email: "sanskar@gmail.com",
    //         name: "Sanskar21",
    //         passwordHash: await encodePassword("Sanskar@21"),
    //         publicKey: "efgh"
    //     }, {
    //         email: "harsh@gmail.com",
    //         name: "Harsh75",
    //         passwordHash: await encodePassword("Harsh@75"),
    //         publicKey: "ijkl"
    //     }, {
    //         email: "vivek@gmail.com",
    //         name: "Vivek20",
    //         passwordHash: await encodePassword("Vivek@20"),
    //         publicKey: "mnop"
    //     }]
    // })

    console.log("users created: \n", gautam)
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });