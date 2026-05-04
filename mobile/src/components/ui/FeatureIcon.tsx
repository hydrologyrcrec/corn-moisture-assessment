import { Text } from "@react-navigation/elements";
import { Image, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Href } from "expo-router";

export default function Feature(props: {name: string, icon: any, navigateTo?: Href}) {
    const router = useRouter();
    return (
        <Pressable style={{flexDirection: 'column', alignItems: 'center'}} disabled={!props.navigateTo} onPress={() => props.navigateTo && router.push(props.navigateTo)}>
            <Image source={props.icon} style={{width: 20, height: 20}}></Image>
            <Text>{props.name}</Text>
        </Pressable>
    )
}