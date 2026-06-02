"use client";
import Image from "next/image";
import Link from "next/link";
type Props = {
  name: string;
  icon: string;
  navigateTo: string;
  isActive?: boolean;
};
export default function Feature({ name, icon, navigateTo, isActive }: Props) {
  return (
    <Link className={`feature ${isActive ? "active" : ""}`} href={navigateTo}>
      <Image src={icon} alt="" width={24} height={24} />
      <span>{name}</span>
    </Link>
  );
}
