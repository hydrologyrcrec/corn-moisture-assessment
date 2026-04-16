import { AppInfo } from "@/constants/AppConstants";
import { Text, View } from "react-native";

export default function Header() {
    return (
        <View style={{position: 'absolute', top: 0, left: 0, right: 0, width: '100%', height: 80, backgroundColor: 'yellow', alignItems: 'center', justifyContent: 'center'}}>
            <Text style={{textAlign: 'center', fontSize: 30}}>{AppInfo.name}</Text>
        </View>
    )
}