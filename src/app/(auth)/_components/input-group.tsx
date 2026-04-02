import { DefaultProps } from "@/types/html"
import { ReactNode } from "react"

type InputGroupProps = DefaultProps & {
    children: ReactNode
    htmlFor: string
    lable: string
}

export default function InputGroup({
    id,
    className = "",
    children,
    htmlFor,
    lable
}: InputGroupProps) {
    return <div id={id} className={"flex flex-col w-full" + className}>
        <label htmlFor={htmlFor}>{lable}</label>
        {children}
    </div>
}