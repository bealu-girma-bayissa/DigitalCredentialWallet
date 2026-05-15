import os
import re

admin_dir = "/home/yihunebelay/fullPortal/DigitalCredentialWallet/frontend/src/modules/admin"

replacements = {
    r"bg-slate-900/50": "bg-white/80",
    r"bg-slate-800/50": "bg-gray-50",
    r"bg-slate-900": "bg-white",
    r"bg-slate-950": "bg-gray-50",
    r"text-white": "text-gray-900",
    r"border-white/10": "border-gray-200",
    r"border-white/5": "border-gray-100",
    r"text-slate-400": "text-gray-500",
    r"text-slate-300": "text-gray-600",
    r"hover:bg-white/10": "hover:bg-gray-100",
    r"bg-white/5": "bg-gray-50",
    r"text-white/70": "text-gray-500",
    r"text-white/50": "text-gray-400",
    r"hover:text-white": "hover:text-gray-900",
    r"text-slate-500": "text-gray-400"
}

for root, _, files in os.walk(admin_dir):
    for file in files:
        if file.endswith((".tsx", ".ts")):
            path = os.path.join(root, file)
            with open(path, "r") as f:
                content = f.read()
            
            for k, v in replacements.items():
                content = content.replace(k, v)
                
            with open(path, "w") as f:
                f.write(content)

print("Replacement complete.")
