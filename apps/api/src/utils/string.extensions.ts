Object.defineProperty(String.prototype, "capitalize", {
    value: function () {
        return this.replace(/^./, this[0].toUpperCase());
    },
    writable: true,
    configurable: true,
});
