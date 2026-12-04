document.addEventListener("DOMContentLoaded", function () {

    const search = document.getElementById("adminSearch");

    if (!search)
        return;

    search.addEventListener("input", function () {

        const value = this.value.toLowerCase().trim();

        document.querySelectorAll(".searchable-item")
            .forEach(function (element) {

                const text = element.textContent.toLowerCase();

                element.style.display =
                    !value || text.includes(value)
                        ? ""
                        : "none";

            });

    });

});