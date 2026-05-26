import sys

def resolve_conflicts(file_path):
    with open(file_path, "r") as f:
        lines = f.readlines()

    new_lines = []
    in_conflict = False
    keep_current = False # True for the part after =======, False for part before =======

    for line in lines:
        if line.startswith("<<<<<<<"):
            in_conflict = True
            keep_current = False
            continue
        if line.startswith("======="):
            keep_current = True
            continue
        if line.startswith(">>>>>>>"):
            in_conflict = False
            keep_current = False
            continue
        
        if not in_conflict:
            new_lines.append(line)
        else:
            if keep_current:
                new_lines.append(line)

    with open(file_path, "w") as f:
        f.writelines(new_lines)

if __name__ == "__main__":
    resolve_conflicts("frontend/src/shared/components/landing/Hero.tsx")
    resolve_conflicts("frontend/src/shared/components/landing/Header.tsx")
