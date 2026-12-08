// ==WindhawkMod==

// @id              new-mod

// @name            Your Awesome Mod

// @description     The best mod ever that does great things

// @version         0.1

// @author          You

// @github          https://github.com/nat

// @twitter         https://twitter.com/jack

// @homepage        https://your-personal-homepage.example.com/

// @include         mspaint.exe

// @compilerOptions -lcomdlg32

// @license         MIT

// ==/WindhawkMod==



// ==WindhawkModReadme==

/\*

\# Your Awesome Mod

This is a place for useful information about your mod. Use it to describe the

mod, explain why it's useful, and add any other relevant details. You can use

\[Markdown](https://en.wikipedia.org/wiki/Markdown) to add links and

\*\*formatting\*\* to the readme.



This short sample customizes Microsoft Paint by forcing it to use just a single

color, and by blocking file opening. To see the mod in action:

\- Compile the mod with the button on the left or with Ctrl+B.

\- Run Microsoft Paint from the start menu (type "Paint") or by running

&#x20; mspaint.exe.

\- Draw something and notice that the orange color is always used, regardless of

&#x20; the color you pick.

\- Try opening a file and notice that it's blocked.



\# Getting started

Check out the documentation

\[here](https://github.com/ramensoftware/windhawk/wiki/Creating-a-new-mod).

\*/

// ==/WindhawkModReadme==



// ==WindhawkModSettings==

/\*

\# Here you can define settings, in YAML format, that the mod users will be able

\# to configure. Metadata values such as $name and $description are optional.

\# Check out the documentation for more information:

\# https://github.com/ramensoftware/windhawk/wiki/Creating-a-new-mod#settings

\- color:

&#x20; - red: 255

&#x20; - green: 127

&#x20; - blue: 39

&#x20; $name: Custom color

&#x20; $description: This color will be used regardless of the selected color.

\- blockOpen: true

&#x20; $name: Block opening files

&#x20; $description: When enabled, opening files in Paint is not allowed.

\*/

// ==/WindhawkModSettings==



// The source code of the mod starts here. This sample was inspired by the great

// article of Kyle Halladay, X64 Function Hooking by Example:

// https://kylehalladay.com/blog/2020/11/13/Hooking-By-Example.html

// If you're new to terms such as code injection and function hooking, the

// article is great to get started.



\#include <gdiplus.h>



using namespace Gdiplus;



struct {

&#x20;   BYTE red;

&#x20;   BYTE green;

&#x20;   BYTE blue;

&#x20;   bool blockOpen;

} settings;



using GdipSetSolidFillColor\_t = decltype(\&DllExports::GdipSetSolidFillColor);

GdipSetSolidFillColor\_t GdipSetSolidFillColor\_Original;

GpStatus WINAPI GdipSetSolidFillColor\_Hook(GpSolidFill\* brush, ARGB color) {

&#x20;   Wh\_Log(L"GdipSetSolidFillColor\_Hook: color=%08X", color);



&#x20;   // If the color is not transparent, replace it.

&#x20;   if (Color(color).GetAlpha() == 255) {

&#x20;       color =

&#x20;           Color::MakeARGB(255, settings.red, settings.green, settings.blue);

&#x20;   }



&#x20;   // Call the original function.

&#x20;   return GdipSetSolidFillColor\_Original(brush, color);

}



using GetOpenFileNameW\_t = decltype(\&GetOpenFileNameW);

GetOpenFileNameW\_t GetOpenFileNameW\_Original;

BOOL WINAPI GetOpenFileNameW\_Hook(LPOPENFILENAMEW params) {

&#x20;   Wh\_Log(L"GetOpenFileNameW\_Hook");



&#x20;   if (settings.blockOpen) {

&#x20;       // Forbid the operation and return without calling the original

&#x20;       // function.

&#x20;       MessageBoxW(GetActiveWindow(), L"Opening files is forbidden",

&#x20;                   L"Surprise!", MB\_OK);

&#x20;       return FALSE;

&#x20;   }



&#x20;   return GetOpenFileNameW\_Original(params);

}



void LoadSettings() {

&#x20;   settings.red = Wh\_GetIntSetting(L"color.red");

&#x20;   settings.green = Wh\_GetIntSetting(L"color.green");

&#x20;   settings.blue = Wh\_GetIntSetting(L"color.blue");

&#x20;   settings.blockOpen = Wh\_GetIntSetting(L"blockOpen");

}



// The mod is being initialized, load settings, hook functions, and do other

// initialization stuff if required.

BOOL Wh\_ModInit() {

&#x20;   Wh\_Log(L"Init");



&#x20;   LoadSettings();



&#x20;   HMODULE gdiPlusModule = LoadLibrary(L"gdiplus.dll");

&#x20;   GdipSetSolidFillColor\_t GdipSetSolidFillColor =

&#x20;       (GdipSetSolidFillColor\_t)GetProcAddress(gdiPlusModule,

&#x20;                                               "GdipSetSolidFillColor");



&#x20;   Wh\_SetFunctionHook((void\*)GdipSetSolidFillColor,

&#x20;                      (void\*)GdipSetSolidFillColor\_Hook,

&#x20;                      (void\*\*)\&GdipSetSolidFillColor\_Original);



&#x20;   Wh\_SetFunctionHook((void\*)GetOpenFileNameW, (void\*)GetOpenFileNameW\_Hook,

&#x20;                      (void\*\*)\&GetOpenFileNameW\_Original);



&#x20;   return TRUE;

}



// The mod is being unloaded, free all allocated resources.

void Wh\_ModUninit() {

&#x20;   Wh\_Log(L"Uninit");

}



// The mod setting were changed, reload them.

void Wh\_ModSettingsChanged() {

&#x20;   Wh\_Log(L"SettingsChanged");



&#x20;   LoadSettings();

}



