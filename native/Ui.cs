using System;

namespace OniStudio {
    internal static class Ui {
        // The base English game can return a null locale.
        internal static bool Chinese=>Localization.GetLocale()?.Code?.StartsWith("zh",StringComparison.OrdinalIgnoreCase)==true;
        internal static string T(string chinese,string english)=>Chinese?chinese:english;

        // Older packs use the Chinese stock captions even with English names.
        // Keep author-supplied captions intact unless they match a stock label.
        internal static string PartName(string caption,string name){
            if(Chinese||string.IsNullOrEmpty(caption))return caption??name;
            switch(caption){
                case "炭治郎":return "Tanjiro";
                case "露西":return "Lucy";
                case "市松羽织":return "Checkered Coat";
                case "月白夹克":return "Moon Jacket";
                case "额角疤痕":return "Scar";
                case "霓虹眼妆":return "Neon Liner";
                case "露西脸型":return "Lucy";
                case "束腿长裤":return "Tapered";
                case "夜城短裤":return "Night City";
                case "熔火镜":return "Goggles";
                case "双星环":return "Twin Buns";
                case "向日葵":return "Sunflower";
                case "积雨云":return "Cloud";
                default:
                    if(caption.EndsWith("的发型",StringComparison.Ordinal))return name+" Hair";
                    if(caption.EndsWith("的上衣",StringComparison.Ordinal))return name+" Top";
                    return caption;
            }
        }
    }
}
