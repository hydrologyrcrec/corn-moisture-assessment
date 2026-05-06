import { View } from "react-native";
import Feature from "./ui/FeatureIcon";

export default function Footer() {
    return (
        <View style={{height: 80, width: '100%', position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', backgroundColor: 'yellow', paddingTop: 10, paddingBottom: 10}}>
            <Feature icon={require(`@/assets/images/info.png`)} name={"Info"} navigateTo={"/"}></Feature>
            <Feature icon={require(`@/assets/images/capture.png`)} name={"Capture"} navigateTo={"/capture"}></Feature>
            <Feature icon={require(`@/assets/images/results.png`)} name={"Results"} navigateTo={"/results"}></Feature>
            <Feature icon={require(`@/assets/images/history.png`)} name={"History"} navigateTo={"/history"}></Feature>
            {/* <Feature icon={require(`@/assets/images/settings.png`)} name={"Settings"}></Feature> */}
        </View>
    )
}